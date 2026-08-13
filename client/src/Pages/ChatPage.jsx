import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import ChatList from "../Components/chat/ChatList"
import MessageBubble from "../Components/chat/MessageBubble"
import MessageInput from "../Components/chat/MessageInput"
import useSocket from "../context/useSocket"
import {
  fetchConversations,
  fetchMessages,
  sendMessage as sendMessageWithApi,
} from "../services/chatService"
import "./ChatPage.css"

function getUserId(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    return JSON.parse(atob(payload)).id
  } catch {
    return null
  }
}

function addUniqueMessage(messages, incomingMessage) {
  if (messages.some((message) => message._id === incomingMessage._id)) return messages
  return [...messages, incomingMessage]
}

export default function ChatPage({ token, onLogout }) {
  const currentUserId = useMemo(() => getUserId(token), [token])
  const { socket, connected } = useSocket()
  const [conversations, setConversations] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [typingUserId, setTypingUserId] = useState(null)
  const typingTimer = useRef(null)
  const messagesEnd = useRef(null)

  const selectedConversation = conversations.find(
    (conversation) => conversation._id === selectedId,
  )
  const contact = selectedConversation?.participants.find(
    (participant) => participant._id !== currentUserId,
  )

  const refreshConversations = useCallback(async () => {
    const result = await fetchConversations()
    setConversations(result)
    setSelectedId((current) => current || result[0]?._id || null)
    return result
  }, [])

  useEffect(() => {
    let active = true
    fetchConversations()
      .then((result) => {
        if (!active) return
        setConversations(result)
        setSelectedId(result[0]?._id || null)
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Could not load conversations")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!selectedId) {
      return undefined
    }

    let active = true
    fetchMessages(selectedId)
      .then((result) => {
        if (active) setMessages(result)
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Could not load messages")
        }
      })

    if (!socket) return () => { active = false }

    const handleMessage = (message) => {
      if (message.conversation !== selectedId) return
      setMessages((current) => addUniqueMessage(current, message))
      refreshConversations()
    }
    const handleTypingStart = ({ conversationId, userId }) => {
      if (conversationId === selectedId) setTypingUserId(userId)
    }
    const handleTypingStop = ({ conversationId }) => {
      if (conversationId === selectedId) setTypingUserId(null)
    }
    const handleChatError = ({ message }) => setError(message)

    socket.emit("join_conversation", { conversationId: selectedId })
    socket.on("receive_message", handleMessage)
    socket.on("typing_start", handleTypingStart)
    socket.on("typing_stop", handleTypingStop)
    socket.on("chat_error", handleChatError)

    return () => {
      active = false
      socket.emit("leave_conversation", { conversationId: selectedId })
      socket.off("receive_message", handleMessage)
      socket.off("typing_start", handleTypingStart)
      socket.off("typing_stop", handleTypingStop)
      socket.off("chat_error", handleChatError)
      setTypingUserId(null)
    }
  }, [refreshConversations, selectedId, socket])

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typingUserId])

  useEffect(() => () => clearTimeout(typingTimer.current), [])

  async function handleSend(content) {
    if (!selectedId) return false
    try {
      setSending(true)
      setError("")

      if (!socket?.connected) {
        const message = await sendMessageWithApi(selectedId, content)
        setMessages((current) => addUniqueMessage(current, message))
        await refreshConversations()
        return true
      }

      return await new Promise((resolve) => {
        socket.timeout(7000).emit(
          "send_message",
          { conversationId: selectedId, content },
          (timeoutError, response) => {
            if (timeoutError || !response?.ok) {
              setError(response?.message || "Message could not be sent")
              resolve(false)
              return
            }
            resolve(true)
          },
        )
      })
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Message could not be sent")
      return false
    } finally {
      setSending(false)
    }
  }

  function handleTyping(isTyping) {
    if (!socket || !selectedId) return
    clearTimeout(typingTimer.current)
    socket.emit(isTyping ? "typing_start" : "typing_stop", {
      conversationId: selectedId,
    })
    if (isTyping) {
      typingTimer.current = setTimeout(() => {
        socket.emit("typing_stop", { conversationId: selectedId })
      }, 1000)
    }
  }

  function handleSelect(conversationId) {
    setMessages([])
    setSelectedId(conversationId)
  }

  return (
    <main className="chat-page">
      <header className="chat-topbar">
        <div>
          <span className="eyebrow">Skill Exchange</span>
          <h1>Messages</h1>
        </div>
        <div className="chat-account-actions">
          <span className={`connection-status${connected ? " is-online" : ""}`}>
            {connected ? "Live" : "Reconnecting"}
          </span>
          <button type="button" className="secondary-button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>

      {error ? <div className="chat-alert" role="alert">{error}</div> : null}

      <section className="chat-shell" aria-label="Chat">
        <aside className="chat-sidebar">
          <div className="sidebar-heading">
            <h2>Conversations</h2>
            <span>{conversations.length}</span>
          </div>
          {loading ? (
            <p className="chat-empty-list">Loading conversations...</p>
          ) : (
            <ChatList
              conversations={conversations}
              currentUserId={currentUserId}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          )}
        </aside>

        <section className="chat-thread" aria-label={contact ? `Chat with ${contact.name}` : "Messages"}>
          {selectedConversation ? (
            <>
              <header className="thread-header">
                <span className="chat-avatar" aria-hidden="true">
                  {(contact?.name || "?").slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <h2>{contact?.name || "Unknown user"}</h2>
                  <p>{selectedConversation.bookingId ? "Booked session chat" : "Direct skill chat"}</p>
                </div>
              </header>

              <div className="message-stream" aria-live="polite">
                {messages.length === 0 ? (
                  <div className="empty-thread">
                    <span aria-hidden="true">✦</span>
                    <h3>Start the conversation</h3>
                    <p>Ask a question, share a resource, or plan your next session.</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <MessageBubble
                      key={message._id}
                      message={message}
                      isOwn={(message.sender?._id || message.sender) === currentUserId}
                    />
                  ))
                )}
                {typingUserId ? <p className="typing-indicator">{contact?.name} is typing...</p> : null}
                <div ref={messagesEnd} />
              </div>

              <MessageInput disabled={sending} onSend={handleSend} onTyping={handleTyping} />
            </>
          ) : (
            <div className="empty-thread no-selection">
              <span aria-hidden="true">✦</span>
              <h2>Your conversations will appear here</h2>
              <p>Open a chat from a mentor profile or a booked session.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

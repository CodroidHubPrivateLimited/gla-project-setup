import { useEffect, useMemo, useState } from "react"
import { io } from "socket.io-client"
import SocketContext from "./socketContextValue"

export function SocketProvider({ token, children }) {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!token) return undefined

    const instance = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:4000", {
      auth: { token },
    })
    const handleConnect = () => {
      setSocket(instance)
      setConnected(true)
    }
    const handleDisconnect = () => {
      setSocket(null)
      setConnected(false)
    }

    instance.on("connect", handleConnect)
    instance.on("disconnect", handleDisconnect)
    return () => {
      instance.off("connect", handleConnect)
      instance.off("disconnect", handleDisconnect)
      instance.disconnect()
    }
  }, [token])

  const value = useMemo(() => ({ socket, connected }), [socket, connected])

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

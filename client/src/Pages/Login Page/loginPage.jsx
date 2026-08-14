import LoginComponent from "../../Components/Login Component/loginComponent"

function LoginPage({ onLogin }){
    
    return(
        <>
        <LoginComponent onLogin={onLogin} />
        </>
    )
}
export default LoginPage

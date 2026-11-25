import React, { useEffect, useState} from "react";
import "./reg-login.css"
import openeye from "../../icons/eye-open.png"
import closeeye from "../../icons/eye-close.png"
import { checkEmail, checkName, checkPassword, checkCheckBox } from "../../utils/validation.js"
import { API_BASE_URL } from '../../utils/api.js'

const Reg = function({ SetMode}){

    const [showPassword, setShowPassword] = useState(false)
    const [submid, setSubmit] = useState(false)
    const [serverMessage, setServerMessage] = useState("")
    const [possition, setPossition] = useState(1)
    const [errorMessage, setErrorMessage] = useState('')
    const [code, setCode] = useState()
    const [started, setStarted] = useState(false)
    const [time, SetTime] = useState(0)

    const [password, setPassword] = useState("")
    const [passwordRepeat, setPasswordReapet] = useState("")
    const [userName, setUserName] = useState("")
    const [email, setEmail] = useState("")
    const [checkbox, setCheckBox] = useState(false)
    
    const firstError = function(){
        return checkEmail(email) || checkName(userName) || checkPassword(password, passwordRepeat) || checkCheckBox(checkbox)
    }
    const CreatUser = async function(){
        const Userdata = {
            name: userName,
            email: email,
            accept: checkbox,
            password: password,
        }
        if(firstError() === ""){
            try {
                const regrespose = await fetch(`${API_BASE_URL}/users/reg`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type" : "application/json"
                        },
                        body: JSON.stringify(Userdata)
                    }
                )
                const result = await regrespose.json();
                if(regrespose.ok){
                    setSubmit(false);
                    setPossition(1)
                    setServerMessage('')
                    SetMode('succes-reg-message')
                    setErrorMessage('')
                }else{
                    setSubmit(false)
                    setServerMessage(Array.isArray(result.message) ? result.message.join(". ") : result.message)
                }
            }catch(err){
                console.error(err)                                   
                setServerMessage("Сервер не отвечает. Попробуйте позже")
            }
        }
    }

    const checkcode = async function (email, code) {
    if(code !== ""){
        const data = {code: code, email: email}
        try{
            const reqest = await fetch(`${API_BASE_URL}/users/check-reg-code`,
                {
                    method: "POST",
                    headers:{
                        "Content-Type" : "application/json"
                    },
                    body: JSON.stringify(data)
                }
            )
            if(reqest.ok){
                setServerMessage('')
                setErrorMessage('')
                CreatUser()
            }else{
                const ErrorResponse = await reqest.json()
                setErrorMessage(ErrorResponse.message)
            }
        }catch(err){
            setErrorMessage('Произошла ошибка')
        }
    }else{
        setErrorMessage('введите код')
    }
}

    const SendData = async function(email){
        setSubmit(false)
        if(!submid && checkEmail(email) === "" && time === 0){
            const UserData = {email: email}
            try{
                const reqest = await fetch(`${API_BASE_URL}/users/send-reg-code`,
                    {
                        method: "POST",
                        headers:{
                            "Content-Type" : "application/json"
                        },
                        body: JSON.stringify(UserData)
                    }
                )
                if(reqest.ok) {
                    setSubmit(true)
                    setPossition(2)
                    setStarted(true)
                    SetTime(300)
                    setErrorMessage('')
                }else{
                    const response = await reqest.json()
                    setErrorMessage(response.message)
                }
            }catch(err){
                setSubmit(false)
                console.log(err)
                setServerMessage('что-то пошло не так')
            }
        }else{
            setServerMessage(checkEmail(email))
        }
    }

    useEffect(()=>{
        const id = setInterval(()=>{
            if(started && possition === 2)
                if(time !== 0) {
                    SetTime(time - 1)
                    setServerMessage(`код отправлен будет действителен в течение ${Math.trunc(time / 60)}:${String(time % 60).padStart(2, "0")}`)
                }
                else{
                    setServerMessage('Срок действия кода истек. Нажмите чтоб отпрвить повторно')
                    setStarted(false)
                    setSubmit(false)
                }
        }, 1000)
        return () => clearInterval(id)
    }, [time, started])

    useEffect(()=>{
        setErrorMessage('')
        setServerMessage('')
        return
    },[possition])

    switch(possition){
        case 1:return(
            <div className="auth-login-body">
                <label className="auth-title">Зарегистрироваться</label>
                <div className="auth-switchmode"><button onClick={()=>SetMode('login')}>Вход</button><button className="active" onClick={()=>SetMode('reg')}>Регистрация</button></div>
                <input value={email} onChange={(e)=>{setEmail(e.target.value)}} className="form-input" placeholder="Введите email"></input>
                <input value={userName} onChange={(e)=>{setUserName(e.target.value)}} className="form-input" placeholder="Введите ваше имя"></input>
                <div className="password-row">
                    <input value={password} onChange={(e)=> {setPassword(e.target.value)}} className="form-input" placeholder="Введите пароль" type={showPassword ? "text" : "password"}></input>
                    <button className="password-toggle" type="button" aria-label="Показать пароль" onClick={()=> setShowPassword(!showPassword)} ><img className="password-toggle-icon" src={showPassword ? openeye : closeeye} alt=""></img></button>
                </div>
                <input value={passwordRepeat} onChange={(e)=> setPasswordReapet(e.target.value)} className="form-input" placeholder="Повторите пароль" type={showPassword ? "text" : "password"}></input>
                <label onChange={(e)=>{setCheckBox(e.target.checked)}} className="auth-accept-politic"><input className="auth-accept" type="checkbox"></input>Я принимаю политику пользования</label>
                {serverMessage && serverMessage}
                <button onClick={()=>{SendData(email)}} className="auth-continue">Продолжить</button>
            </div> 
        )
        case 2:return(
            <div id="recovery-code-body">
                <label className="recovery-title">Подтвердите почту</label>
                <label>Введите код</label>
                <input className="form-input" value={code} onChange={(e)=>{setCode(e.target.value)}}></input>
                <label className="message">{serverMessage}</label>
                <label className="message">{errorMessage}</label>
                <div className="recovery-button-complex">
                    <label onClick={()=>{setPossition(1)}} className="recovery-back">Назад</label>
                    <button onClick={()=>{checkcode(email, code)}} className="recovery-submit">Продолжить</button>
                </div>
            </div>
        )
    }
}


export default Reg
import { useEffect, useState } from "react"
import './personal-accont.css'
import profileicon from '../../icons/profileicon.png'
import lock from '../../icons/lock.png'
import home from '../../icons/home.png'
import data from '../../icons/data.png'
import personaldata from '../../icons/personaldata.png'
import exit from '../../icons/exit.png'
import seak from '../../icons/seak.png'
import openeye from "../../icons/eye-open.png"
import closeeye from "../../icons/eye-close.png"
import { checkName, checkPassword } from "../../utils/validation"

const PersonalAccount = function ({ SetMode, SetUser, user, reqesthistory, Setreqesthistory, setNavigain }) {
    const [possition, setPossition] = useState('main')
    const [open, SetOpen] = useState(false)
    const [search, SetSearch] = useState('')
    const [errorMessage, setErrorMessage] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [newName, setNewName] = useState('')
    const [result, setResult] = useState([])
    const [selectedItem, setSelectedItem] = useState(null)
    const [tostepinfo, setToStepInfo] = useState({})
    const [extaqestion, SetExtaQestion] = useState(false)
    const [code, setCode] = useState('')
    const [ToSetpAuntefication, SetToSetpAuntefication] = useState(false)
    const [time, SetTime] = useState(0)
    const [started, setStarted] = useState(false)
    const [submid, setSubmit] = useState(false)
    const [serverMessage, setServerMessage] = useState(false)

    const word = [
        {
            title: "Безопасноть",
            keywords: ["пароль", "сменить пароль", "безопасность", "защита", "сменить имя", "поменять имя", "редактировать имя", "имя", "редактировать email", "сменить email", "редактировать почту", "сменить почту", "активные сессии", "сессии", "двухэтапная аунтефикация", "Удалить аккаунт"],
            possition: 'safaty-info'
        },
        {
            title: "Личные данные",
            keywords: ['данные', "личные данные", "email", "почта", "имя", "регистрация", "дата регистрации"],
            possition: 'personal-info'
        },
        {
            title: "Данные",
            keywords: ['данные', "история", 'история запросов'],
            possition: 'data-info'
        },
    ]

    useEffect(() => {
        if (search !== '') {
            SetOpen(true)
            setResult(word.filter(({ keywords }) => keywords.includes(search.trim().toLowerCase())))
            console.log(result)
        } else {
            SetOpen(false)
        }
        return
    }, [search])

    useEffect(() => {
        setResult([])
        SetSearch('')
        setSelectedItem(null)
        return
    }, [possition])

    useEffect(()=>{
        const id = setInterval(()=>{
            if(started && possition === 'confir-email')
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

    const exite = async function () {
        try {
            const reqest = await fetch("http://localhost:3000/users/logout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include'
            })
            if (reqest.ok) {
                SetUser(null)
                SetMode('login')
                Setreqesthistory([])
            }
        } catch (err) {
            console.log(err)
            setErrorMessage('Произошла ошибка')
            setPossition('main')
        }
    }

    const CheckPasswordForEdite = async function () {
        if (checkPassword(password, password) === '') {
            const data_password = {
                password: password,
                email: user.email
            }
            try {
                const reqest = await fetch("http://localhost:3000/users/edite-name", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data_password),
                })
                if (reqest.ok) {
                    setPossition('edite-password-2')
                } else {
                    setErrorMessage('что то пошло не так')
                }
            } catch (err) {
                console.log(err)
            }
        } else {
            setErrorMessage(checkPassword(password, password))
        }
    }

    const setnewname = async function () {

        if (checkName(newName) === '') {
            const data_name = {
                name: newName,
                email: user.email
            }

            try {
                const reqest = await fetch("http://localhost:3000/users/set-new-name",
                    {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(data_name)
                    }
                )
                if (reqest.ok) {
                    setPossition('success-name-change')
                    setErrorMessage('')
                    SetUser(previousUser => ({ ...previousUser, name: data_name.name }))
                }
            } catch (err) {
                console.log(err)
            }
        }
    }

    const delaccount = async function () {
        if(checkPassword(password, password) === ''){
            const data = {
                password: password,
                email: user.email,
            }
            try {
                const reqest = await fetch("http://localhost:3000/users/delete-acount", {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data),
                    credentials: 'include'
                })
                if (reqest.ok) {
                    SetMode('login')
                    SetUser(null)
                    setPassword('')
                } else {
                    setErrorMessage('не верный пароль')
                }
            } catch (err) {
                console.log(err)
            }
        }else{
            setErrorMessage('проверте пароль')
        }
    }
    
    const OnToSetpAuntefication = async function(){
        if(checkPassword(password, password) === ''){
            const data = {
                password: password,
                email: user.email,
            }
            try{
                const reqest = await fetch("http://localhost:3000/users/check-password-for-auth",{
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data),
                    credentials: 'include'
                })
                if(reqest.ok){
                    setToStepInfo(await reqest.json())
                    setPossition('to-step-auntefication')
                }else{
                    setErrorMessage(await reqest.json().message)
                }
            }catch (err){
                console.log(err)
            }
        }else{
            setErrorMessage('проверте пароль')
        }
    }

    const CheckPassword = async function(){
        if(checkPassword(password, password) === ''){
            const data = {
                email: user.email,
                password: password
            }
            try{
                const reqest = await fetch("http://localhost:3000/users/check-password",{
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data),
                    credentials: 'include'
                })
                if(reqest.ok){
                    SetMode('recovery-password')
                    setNavigain('second-state')
                }else{
                    setErrorMessage('не верный пароль')
                }
            }catch (err){
                console.log(err)
            }
        }else{
            setErrorMessage('проверте пароль')
        }
    }

    const checkcode = async function (email, code) {
        if(code !== ""){
            const data = {code: code, email: email}
            try{
                const reqest = await fetch("http://localhost:3000/users/check-to-step-auntefication",
                    {
                        method: "POST",
                        headers:{
                            "Content-Type" : "application/json"
                        },
                        credentials: 'include',
                        body: JSON.stringify(data)
                    }
                )
                if(reqest.ok){
                    const reqest = await SwithToStepAuntefication(user.email)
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

    const SwithToStepAuntefication = async function (email) {
        const data = {email: email}
        try{
            const reqest = await fetch("http://localhost:3000/users/switch-to-step-auntefication",
                {
                    method: "POST",
                    headers:{
                        "Content-Type" : "application/json"
                    },
                    credentials: 'include',
                    body: JSON.stringify(data)
                }
            )
            if(reqest.ok){
                setToStepInfo(await reqest.json())
                setPossition('to-step-auntefication')
            }else{
                const ErrorResponse = await reqest.json()
                setErrorMessage(ErrorResponse.message)
            }
        }catch(err){
            setErrorMessage('Произошла ошибка')
        }
    }

    const sendcodeforauntefication = async function() {
        const data = {email: user.email,}
        try{
            const reqest = await fetch('http://localhost:3000/users/sendletterforauntefication',{
                method: 'POST',
                headers:{
                    "Content-Type" : "application/json"
                },
                credentials: 'include',
                body: JSON.stringify(data)
            })
            if(reqest.ok){
                setSubmit(true)
                setStarted(true)
                SetTime(300)
                setErrorMessage('')
                setServerMessage('')
                setPossition('confir-email')
            }else{
                const response = await reqest.json()
                setServerMessage(`${response.message}`)
            }
        }catch(err){
            console.log(err)
        }
    }

    const moreinfo = function (selectedItem) {
        const response = JSON.parse(selectedItem.responsetext)
        return (
            <div className="more-info">
                <label className="titels">Запрос</label>
                <label className="answer-text">{selectedItem.reqesttext}</label>
                <label className="titels">Ответ кратко</label>
                <label>{response.header}</label>
                <label className="titels">Ответ подробно</label>
                <label>{response.explanation}</label>
                <label className="titels">Дата</label>
                <label>{new Date(selectedItem.reqestdate).toLocaleDateString('ru-Ru')}</label>
            </div>
        )
    }

    const checkPossition = function () {
        if (possition === 'main') return (
            <div className="body-info">
                <label id="Hello-label">Здравствуйте {user?.name}</label>
                <label id="email-label">{user?.email}</label>
                {errorMessage ? <label id="err">{errorMessage}</label> : <label></label>}
                <div id="search-complex">
                    <img src={seak} alt="seak"></img>
                    <input placeholder="поиск" className="search" onChange={(e) => { SetSearch(e.target.value) }}></input>
                </div>
                {open ? <div id="open-search-container">
                    <label onClick={() => { if (result.length > 0) setPossition(result[0].possition) }}>{result.length > 0 && search !== '' ? result[0].title : 'ничего не нашлось'}</label>
                </div> : <div id="close-search-container">
                    <label id="search-notfound"></label>
                </div>}
            </div>
        )
        else if (possition === 'personal-info') return (
            <div className="body-info">
                <p className="personal-info-felds">Имя</p>
                <label className="personal-info-felds">{user.name}</label>
                <p className="personal-info-felds">Почта</p>
                <label className="personal-info-felds">{user.email}</label>
                <p className="personal-info-felds">Дата регистрации</p>
                <label className="personal-info-felds">{new Date(user.regdate).toLocaleDateString('ru-RU')}</label>
            </div>
        )
        else if (possition === 'safaty-info') return (
            <div className="body-info">
                <div id="pleace-area">
                    <div className="safaty-info-cntainer">
                        <label className="topic">Дата регистрации</label>
                        <label className="info-felds">{new Date(user.regdate).toLocaleDateString('ru-RU')}</label>
                    </div>
                    <div className="safaty-info-cntainer">
                        <label onClick={() => { setPossition('edite-password-1') }} className="topic">Редактировать имя</label>
                        <label className="info-felds"></label>
                    </div>
                    <div className="safaty-info-cntainer">
                        <label className="topic">Редактировать email</label>
                        <label className="info-felds"></label>
                    </div>
                    <div className="safaty-info-cntainer">
                        <label onClick={()=>{setPossition('accept-password-for-edite')}} className="topic">Пароль</label>
                    </div>
                    <div className="safaty-info-cntainer">
                        <label onClick={()=>{setPossition('accept-password-for-to-step-antefication')}} className="topic">Двухэтапная аунтефикация</label>
                        <label className="info-felds"></label>
                    </div>
                    <div className="safaty-info-cntainer">
                        <label onClick={() => { setPossition('accept-password') }} className="topic">Удалить аккаунт</label>
                        <label className="info-felds"></label>
                    </div>
                </div>
            </div>
        )
        else if (possition === 'data-info') return (
            <div className="body-info">
                <label id="histoy-of-reqests">История запросов</label>
                {reqesthistory.length > 0 ? <div className="history-felds-container">
                    {
                        <div id="history-container">
                            {reqesthistory.map((item) => <div onClick={() => { setSelectedItem(item) }} className={selectedItem ? "history-feld-coverd" : "history-feld"} key={item.id}>
                                <label>{item.reqesttext.length <= 20 ? (item.reqesttext).slice(0, 20): `${(item.reqesttext).slice(0, 20)}...`}</label>
                                <label className="history-date">{new Date(item.reqestdate).toLocaleDateString('ru-Ru')}</label>
                            </div>)}
                            {selectedItem && (<div onClick={(e)=>{if(e.target === e.currentTarget) setSelectedItem(null)}} className="history-overlay">{moreinfo(selectedItem)}</div>)}
                        </div>
                    }
                </div> : <div className="history-felds-container">
                    <label id="clear-history">История запросов пуста</label>
                </div>}
            </div>
        )
        else if (possition === 'accept-password') return (
            <div className="body-info">
                <div id="accept-delete-form">
                    <label>Введите пароль от аккаунта</label>
                    <div className="password-row">
                        <input value={password} onChange={(e) => { setPassword(e.target.value) }} className="form-input" placeholder="Введите пароль" type={showPassword ? "text" : "password"}></input>
                        <button className="password-toggle" type="button" aria-label="Показать пароль" onClick={() => setShowPassword(!showPassword)} >
                            <img className="password-toggle-icon" src={showPassword ? openeye : closeeye} alt=""></img>
                        </button>
                    </div>
                    <label className="forget-password-label" onClick={()=>{SetMode('recovery-password')}}>Забыли пароль?</label>
                    <p className="account-message">{errorMessage}</p>
                    <button onClick={() => { delaccount() }} className="account-confirm">Подтвердить</button>
                </div>
            </div>
        )
        else if (possition === 'accept-password-for-to-step-antefication') return (
            <div className="body-info">
                <div id="accept-delete-form">
                    <label>Введите пароль от аккаунта</label>
                    <div className="password-row">
                        <input value={password} onChange={(e) => { setPassword(e.target.value) }} className="form-input" placeholder="Введите пароль" type={showPassword ? "text" : "password"}></input>
                        <button className="password-toggle" type="button" aria-label="Показать пароль" onClick={() => setShowPassword(!showPassword)} >
                            <img className="password-toggle-icon" src={showPassword ? openeye : closeeye} alt=""></img>
                        </button>
                    </div>
                    <label className="forget-password-label" onClick={()=>{SetMode('recovery-password')}}>Забыли пароль?</label>
                    <p className="account-message">{errorMessage}</p>
                    <button onClick={() => {OnToSetpAuntefication()}} className="account-confirm">Подтвердить</button>
                </div>
            </div>
        )
        else if (possition === 'accept-password-for-edite') return (
            <div className="body-info">
                <div id="accept-delete-form">
                    <label>Введите пароль от аккаунта</label>
                    <div className="password-row">
                        <input value={password} onChange={(e) => { setPassword(e.target.value) }} className="form-input" placeholder="Введите пароль" type={showPassword ? "text" : "password"}></input>
                        <button className="password-toggle" type="button" aria-label="Показать пароль" onClick={() => setShowPassword(!showPassword)} >
                            <img className="password-toggle-icon" src={showPassword ? openeye : closeeye} alt=""></img>
                        </button>
                    </div>
                    <p className="account-message">{errorMessage}</p>
                    <label className="forget-password-label" onClick={()=>{SetMode('recovery-password')}}>Забыли пароль?</label>
                    <button onClick={() => {CheckPassword()}} className="account-confirm">Подтвердить</button>
                </div>
            </div>
        )
        else if (possition === 'edite-password-1') return (
            <div className="body-info">
                <div id="accept-edite-form">
                    <label>Введите пароль от аккаунта</label>
                    <div className="password-row">
                        <input value={password} onChange={(e) => { setPassword(e.target.value) }} className="form-input" placeholder="Введите пароль" type={showPassword ? "text" : "password"}></input>
                        <button className="password-toggle" type="button" aria-label="Показать пароль" onClick={() => setShowPassword(!showPassword)} >
                            <img className="password-toggle-icon" src={showPassword ? openeye : closeeye} alt=""></img>
                        </button>
                    </div>
                    <p className="account-message">{errorMessage}</p>
                    <label className="forget-password-label" onClick={()=>{SetMode('recovery-password')}}>Забыли пароль?</label>
                    <button onClick={() => { CheckPasswordForEdite() }} className="account-confirm">Подтвердить</button>
                </div>
            </div>
        )
        else if (possition === 'edite-password-2') return (
            <div id="body-edite-password-2">
                <label id="main-label-edite">Введите новое имя</label>
                <input value={newName} onChange={(e) => { setNewName(e.target.value) }} placeholder="Введите новое имя"></input>
                <label className="account-message">{errorMessage}</label>
                <button onClick={() => { setnewname() }}>Продолжить</button>
            </div>
        )
        else if (possition === 'success-name-change') return (
            <div className="body-info">
                <div id="name-change-success">
                    <label className="account-success-title">Вы успешно сменили имя</label>
                    <button className="account-success-continue" onClick={() => { setPossition('main') }}>Продолжить</button>
                </div>
            </div>
        )
        else if(possition === "to-step-auntefication")return (
            <section className="two-step-card">
                <div className="two-step-settings">
                    <h2>Двухэтапная аутентификация</h2>
                    <p>Статус: {tostepinfo.status ? 'Включена' : 'Выключена'}</p>
                    <p>{tostepinfo.ondate ? `Действует с ${tostepinfo.ondate}` : ''}</p>
                    <p>{serverMessage}</p>
                    <button onClick={tostepinfo.status === 'on' ?()=>SetExtaQestion(true) : ()=>{sendcodeforauntefication()}}>{tostepinfo.status ? 'Выключить' : 'Включить'}</button>
                </div>
                {extaqestion && tostepinfo.status === 'on' ? <div className="exta-qestion">
                    <label>Вы уверены что хотите выключить двухэтапную аунтификация?</label>
                    <div>
                        <button onClick={sendcodeforauntefication}>Да</button>
                        <button onClick={()=>{SetExtaQestion(false)}}>Назад</button>
                    </div>
                </div> : null}
            </section>
        )
        else if(possition === "confir-email") return(
            <div id="recovery-code-body">
                <label className="recovery-title">Подтвердите почту</label>
                <label>Введите код</label>
                <input className="form-input" value={code} onChange={(e)=>{setCode(e.target.value)}}></input>
                <label className="message">{serverMessage}</label>
                <label className="message">{errorMessage}</label>
                <div className="recovery-button-complex">
                    <label onClick={()=>{setPossition("to-step-auntefication")}} className="recovery-back">Назад</label>
                    <button onClick={()=>{checkcode(user.email, code)}} className="recovery-submit">Продолжить</button>
                </div>
            </div>
        )
    }

    return (
        <div id="body">
            <div id="navigation">
                <div id="account-photo">
                    <img src={profileicon} alt="Profile Icon"></img>
                </div>
                <div className="felds" onClick={() => { setPossition('main') }}>
                    <img className="icon" src={home} alt="Home Icon"></img>
                    <label>Главная</label>
                </div>
                <div className="felds" onClick={() => { setPossition('personal-info') }}>
                    <img className="icon" src={personaldata} alt="Personal Data Icon"></img>
                    <label>Личные данные</label>
                </div>
                <div className="felds" onClick={() => { setPossition('safaty-info') }}>
                    <img className="icon" src={lock} alt="Lock Icon"></img>
                    <label>Безопасность</label>
                </div>
                <div className="felds" onClick={() => { setPossition('data-info') }}>
                    <img className="icon" src={data} alt="Data Icon"></img>
                    <label>Данные</label>
                </div>
                <div className="felds" onClick={() => { exite() }}>
                    <img className="icon" src={exit} alt="Exit Icon"></img>
                    <label id="exit-label">Выход</label>
                </div>
            </div>
            <div id="info-place">
                {checkPossition()}
            </div>
        </div>
    )
}

export default PersonalAccount

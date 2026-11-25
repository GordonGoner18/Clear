import { useEffect, useState } from "react"
import './fast-check.css'
import AiIcon from '../../icons/ai.png'
import { API_BASE_URL } from '../../utils/api.js'

const FastCheck = function({user, SetMode}){
    const[answer, setAnswer] = useState('')
    const[reqest_text, SetReqestText] = useState('')
    const [animation, SetAnimation] = useState(false)
    const[loading, setLoading] = useState(false)
    const[message, setMessage] = useState('Здесь будет ответ')
    const[error, setErrorMessage] = useState('')

    const GetAiResponse = async function(){
        
        if(user){
            if(reqest_text !== ''){
                const data = {
                    qestion: reqest_text,
                    email: user.email
                }
                setLoading(true)
                setErrorMessage('')
                try{
                    setAnswer('')
                    const reqest = await fetch(`${API_BASE_URL}/users/aiqestion`,{
                        method: 'POST',
                        headers: {
                            "Content-Type" : "application/json"
                        },
                        body: JSON.stringify(data)
                    })
                    if(reqest.ok){
                        setMessage('Ответ получен')
                        const response = await reqest.json()
                        setAnswer(response.answer)
                        setLoading(false)
                    }else{
                        setLoading(false)
                        setMessage('Произошла ошибка')
                    }
                }catch(err){
                    console.log(err)
                }
            }else{
                setErrorMessage('Введите запрос')
            }

        }else{
            SetMode('login')
        }

    }

    const setcolor = function(){
        switch(answer.header){
            case 'Небезопасно': return 'Header-red'
            case 'Нужна осторожность':  return 'Header-yelow'
            case 'Явных признаков угрозы нет': return 'Header-green'
            default: return 'Header-black'
        }

    }

    useEffect(()=>{
        const input_feld = document.getElementById('input-forai')
        const handlekey = (event) => {
            if(event.key === 'Enter'){
                GetAiResponse()
            }
        }
        input_feld.addEventListener('keydown', handlekey)
        return () => input_feld.removeEventListener('keydown', handlekey)
    },[GetAiResponse])

    useEffect(()=>{
        const callback = function(entries){
            if(entries[0].isIntersecting)
            SetAnimation(true)
        }
            const MainLabel = document.getElementById('main-label-check')
            const listener = new IntersectionObserver(callback)
            listener.observe(MainLabel);
        return ()=>{listener.disconnect()}
    },[])

    return(
        <div id="fast-check-main-body">
            <label className={animation ? 'acive-label-check' : 'pasive-label-check'} id="main-label-check">Проверте сайт или ресурс</label>
            <div id="fast-check-body">
                <div id="input-check-complex">
                    <label>Ведите имя или адрес ресурса для проверки</label>
                    <input id="input-forai" value={reqest_text} onChange={(e)=>{SetReqestText(e.target.value)}}></input>
                    <label id="error-massage">{error}</label>
                    <button onClick={GetAiResponse}>Продолжить</button>
                </div>
                <div id="answer-body">
                {loading ?
                    <div id="loading-complex">
                        <label id="dots1">.</label>
                        <label id="dots2">.</label>
                        <label id="dots3">.</label>
                        <label id="loading">Готовлю ответ</label>
                        <img id="AiIocn" src={AiIcon} alt="AiIcon"></img>
                    </div>
                  : <div id="loading-complex"><label id="loading">{message}</label></div>}
                  <div id="aianswer">
                    <label id={setcolor()}>{answer.header}</label>
                    <label id="explanation">{answer.explanation}</label>
                  </div>
                <label id="ai-mistake">ИИ может ошибатся</label>
                </div>
                <label id="qustion-label"></label>
            </div>
        </div>
    )
}

export default FastCheck
import './App.css'
import './form-controls.css'
import Header from'./Components/Header/header.jsx'
import Home from './Components/home-page/home-page.jsx'
import Reg from './Components/loginform-regform-page/reg.jsx'
import SuccessRegmessage from './Components/success-regmessage-page/success-regmessage-page.jsx'
import RecoveryPage from './Components/recovery-page/recovery-page.jsx'
import { useEffect, useState } from 'react'
import Loginform from './Components/loginform-regform-page/loginform-page.jsx'
import PersonalAccount from './Components/personal-account/personal-account.jsx'
import About from './Components/about-page/about-page.jsx'
import Popular from './Components/popular-question-page/popular-question.jsx'
import FastCheck from './Components/fast-check/fast-check.jsx'
import { API_BASE_URL } from './utils/api.js'


function App() {
  const [mode, SetMode] = useState('home')
  const [user, SetUser] = useState(null)
  const [reqesthistory, Setreqesthistory] = useState([])
  const [navigatin, setNavigain] = useState("first-state")
  
  const auntification = async function() {
    try{
        const reqest = await fetch(`${API_BASE_URL}/users/auntification`,{
        method: "POST",
        headers: {
        "Content-Type" : "application/json"
        },
        credentials: "include"
      })
      if(reqest.ok){
        const data = await reqest.json()
        SetUser(data)
        return true
      }else{
        SetUser(null)
        return false
      }
    }catch(err){
      console.log(err)
      SetUser(null)
      return false
    }
  }
  
  const Getreqesthistory = async function(){
    try{
      const reqest = await fetch(`${API_BASE_URL}/users/gethistory`,{
        method: 'GET',
        headers: {
        "Content-Type" : "application/json"
        },
        credentials: "include"
      })
      if(reqest.ok){
        const data = await reqest.json()
        Setreqesthistory(data)
        console.log(data)
        return true
      }
    }catch(err){
      console.log(err)
    }
  }

  useEffect(()=>{
    auntification()
    Getreqesthistory()
    return ()=>{}
  },[mode])
  
  switch(mode){
    case 'home':
      return(
        <div className='conteiner'>
          <Header SetMode={SetMode}/>
          <Home/>
          <FastCheck SetMode={SetMode} user={user}/>
          <About/>
          <Popular/>
        </div>
      )
    case 'login':
        return(
          <div className='conteiner-personal'>
          <Header SetMode={SetMode}/>
          <Loginform Getreqesthistory={Getreqesthistory} SetMode={SetMode} SetUser={SetUser} auntification={auntification}/>  
        </div>
      )
      case 'succes-reg-message': 
      return(
        <div className='conteiner-personal'>
          <Header SetMode={SetMode}/>
          <SuccessRegmessage SetMode={SetMode}/>
        </div>
      )
      case 'reg':
        return(
          <div className='conteiner-personal'>
              <Header SetMode={SetMode}/>
              <Reg SetMode={SetMode}/>
            </div>
          )
      case 'recovery-password':
        return(
          <div className='conteiner-personal'>
            <Header SetMode={SetMode}/>
            <RecoveryPage mode={mode} navigatin={navigatin} setNavigain={setNavigain} user={user} SetMode={SetMode}/>
          </div>
        )
      case 'prsonal-account':
        return(
          <div className='conteiner-personal'>
            <Header SetMode={SetMode}/>
            {user? <PersonalAccount navigatin={navigatin} setNavigain={setNavigain} Setreqesthistory={Setreqesthistory} SetMode={SetMode} reqesthistory={reqesthistory} SetUser={SetUser} user={user}/>: <Loginform SetMode={SetMode} SetUser={SetUser}/>}
          </div>
        )
  }
}
export default App

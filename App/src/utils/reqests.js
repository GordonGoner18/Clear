export const checkcode = async function (email, code) {
    if(code !== ""){
        const data = {code: code, email: email}
        try{
            const reqest = await fetch("http://localhost:3000/users/check-reg-code",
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

export const checkcoderecovery = async function (email, code) {
        if(code !== ""){
            const data = {code: code, email: email}
            try{
                const reqest = await fetch("http://localhost:3000/users/Recovery-Password-Code",
                    {
                        method: "POST",
                        headers:{
                            "Content-Type" : "application/json"
                        },
                        body: JSON.stringify(data)
                    }
                )

                if(reqest.ok){
                    const response = await reqest.text()
                    if(await response === 'success'){
                        setNavigain('third-state')
                        setServerMessage('')
                        setErrorMessage('')
                    }else if(await response === 'не верный код'){
                        setErrorMessage(await response)
                    }
                    else{
                        setServerMessage('что-то пошло не так попробуйте позже')
                    }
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

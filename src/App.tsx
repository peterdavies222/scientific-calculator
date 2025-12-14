import { useState, useEffect } from 'react'
import './scss/master.scss'

function App() {
  const [settingStandard, setSettingStandard] = useState<boolean>(true)
  const [screenValue, setScreenValue] = useState<string>('0')
  const [justEvaluated, setJustEvaluated] = useState<boolean>(true)
  const [recentDecimal, setRecentDecimal] = useState<boolean>(false)
  const [lastAnswer, setLastAnswer] = useState<string>('0')

  const appendValue = (value: string) => {
    setScreenValue(prev => {
      if(value != '.' && justEvaluated || value == '.' && screenValue == '0') {
        return value
      } else if(value != '.' && !justEvaluated && screenValue != '0') {
        return prev + value
      } else if(value == '.' && recentDecimal && !justEvaluated) {
        return prev
      } else if(value == '.' && !recentDecimal && !justEvaluated) {
        setRecentDecimal(true)
        return prev + value
      } else if(value == '.' && justEvaluated) {
        setRecentDecimal(true)
        return '0.'
      } else {
        return '0'
      }
    })
    setJustEvaluated(false)
  }

  const operator = (operator: string) => {
    let newScreenValue = screenValue
    if(['+', '-', '/', '÷', '×', '^', '%'].includes(screenValue.substring(screenValue.length - 1, screenValue.length))) {
      newScreenValue = newScreenValue.slice(0, newScreenValue.length - 1) + operator
    } else {
      newScreenValue = newScreenValue + operator
    }
    setScreenValue(newScreenValue)
    setJustEvaluated(false)
    setRecentDecimal(false)
  }

  const appendScientific = (value: string) => {
    let newScreenValue = screenValue
    if(value == '(') {
      if(screenValue == '0') {
        newScreenValue = value
      } else {
        newScreenValue += value
      }
    } else if(value == ')') {
      if(screenValue.includes('(')) {
        newScreenValue += value
      } else {
        return
      }
    } else if(value == '^') {
      if(['+', '-', '/', '÷', '×', '^', '%'].includes(screenValue.substring(screenValue.length - 1, screenValue.length))) {
        newScreenValue = newScreenValue.slice(0, newScreenValue.length - 1) + value
      } else {
        newScreenValue += value
      }
    }
    setScreenValue(newScreenValue)
    setJustEvaluated(false)
    setRecentDecimal(false)
  }

  const appendTrigonometric = (input: string) => {
    setScreenValue(prev => {
      if(justEvaluated) {
        return input + '('
      } else if(prev == '0' && !justEvaluated) {
        return input + '('
      } else {
        return prev + input + '('
      }
    })
    setJustEvaluated(false)
    setRecentDecimal(false)
  }

  const appendAns = () => {
    setScreenValue(prev => {
      if(prev.includes('.') && lastAnswer.includes('.')) {
        return prev + 'x' + lastAnswer
      } else if(prev.includes('.') && !lastAnswer.includes('.') || !prev.includes('.') && lastAnswer.includes('.')) {
        return prev + lastAnswer
      } else if(!prev.includes('.') && !lastAnswer.includes('.')) {
        return prev + lastAnswer
      } else {
        return prev
      }
    })
  }


  const clearCalc = () => {

  }

  const evaluate = () => {
    let newScreenValue = screenValue
    newScreenValue = newScreenValue.replaceAll(/(\d)\(/g, '$1*('); // bracket multiplication
    newScreenValue = newScreenValue.replaceAll(')(', ')*(') // bracket multiplication
    newScreenValue = newScreenValue.replaceAll(/(\d)(π|e)/g, '$1 * $2')
    newScreenValue = newScreenValue.replaceAll(/(π|e)(π|e)/g, '$1 * $2')
    newScreenValue = newScreenValue.replaceAll('π', 'Math.PI')
    newScreenValue = newScreenValue.replaceAll('e', 'Math.E')
    newScreenValue = newScreenValue.replaceAll('×', '*')
    newScreenValue = newScreenValue.replaceAll('÷', '/')
    newScreenValue = newScreenValue.replaceAll('^', '**')
    newScreenValue = newScreenValue.replaceAll('sin', 'Math.sin')
    newScreenValue = newScreenValue.replaceAll('cos', 'Math.cos')
    newScreenValue = newScreenValue.replaceAll('tan', 'Math.tan')

    console.log('evaluating', newScreenValue)
    newScreenValue = eval(newScreenValue)
    setScreenValue(newScreenValue.toString())
    setJustEvaluated(true)
    setLastAnswer(newScreenValue.toString())
  }


  const handleInput = (input: string) => {
    const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', 'π', 'e']
    const simpleOperators = ['+', '-', '×', '÷', '%', '*', '/']
    const scientificOperators = ['(', ')', '^']
    const trigonometricOperators = ['sin', 'cos', 'tan']
    if(digits.includes(input)) {
      appendValue(input)
    } else if(simpleOperators.includes(input)) {
      operator(input)
    } else if(scientificOperators.includes(input)) {
      appendScientific(input)
    } else if(input == '=' || input == 'Enter') {
      evaluate()
    } else if(trigonometricOperators.includes(input)) {
      appendTrigonometric(input)
    } else if(input == 'ans') {
      appendAns()
    } else if(input == 'ce') {
      clearCalc()
    } else {
      console.log('invalid input')
    }
  }

  useEffect(()=> {
    const handleKey = (e) => {
      console.log(e.key)
      handleInput(e.key)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [screenValue, justEvaluated])

  useEffect(()=> {
    const screen: HTMLElement | null = document.querySelector('.screen')
    const screenSpan: HTMLElement | null | undefined = screen?.querySelector('span')
    if(screen && screenSpan) {
      console.log('constraining')
      const screenWidth = screen.offsetWidth
      const screenPadding = parseInt(window.getComputedStyle(screen).getPropertyValue('padding-inline'))
      const maxScreenSpanWidth = screenWidth - screenPadding
      console.log(maxScreenSpanWidth)
      screenSpan.style.maxWidth = `${maxScreenSpanWidth}px`
    }
  }, [])

  return (
    <>
      <div className="container">

        <div className="settings">
          <div className={`input-group ${settingStandard ? 'active' : 'inactive'}`}>
            <input onClick={()=>setSettingStandard(true)} type="radio" name="settings" value="standard" id="standard" defaultChecked />
            <label htmlFor="standard">STANDARD</label>
          </div>
          <div className={`input-group ${settingStandard ? 'inactive' : 'active'}`}>
            <input onClick={()=>setSettingStandard(false)} type="radio" name="settings" value="scientific" id="scientific" />
            <label htmlFor="scientific">SCIENTIFIC</label>
          </div>
        </div>

        <div className="calculator">
          <div className="screen"><span>{screenValue}</span></div>
          <div className="standard">
            <button className="r4 c1 number" onClick={()=>handleInput('0')}>0</button>
            <button className="r3 c1 number" onClick={()=>handleInput('1')}>1</button>
            <button className="r3 c2 number" onClick={()=>handleInput('2')}>2</button>
            <button className="r3 c3 number" onClick={()=>handleInput('3')}>3</button>
            <button className="r2 c1 number" onClick={()=>handleInput('4')}>4</button>
            <button className="r2 c2 number" onClick={()=>handleInput('5')}>5</button>
            <button className="r2 c3 number" onClick={()=>handleInput('6')}>6</button>
            <button className="r1 c1 number" onClick={()=>handleInput('7')}>7</button>
            <button className="r1 c2 number" onClick={()=>handleInput('8')}>8</button>
            <button className="r1 c3 number" onClick={()=>handleInput('9')}>9</button>
            <button className="r4 c2 decimal" onClick={()=>handleInput('.')}>.</button>
            <button className="r4 c3 equals" onClick={()=>handleInput('=')}>=</button>
            <button className="r1 c4 operator" onClick={()=>handleInput('+')}>+</button>
            <button className="r2 c4 operator" onClick={()=>handleInput('-')}>–</button>
            <button className="r3 c4 operator" onClick={()=>handleInput('×')}>×</button>
            <button className="r4 c4 operator" onClick={()=>handleInput('÷')}>÷</button>
            <button className="r12 c5 operator" onClick={()=>handleInput('ans')}>Ans</button>
            <button className="r34 c5 operator" onClick={()=>handleInput('ce')}>CE</button>
          </div>
          <div className={`scientific ${settingStandard ? 'hidden' : 'visible'}`}>
            <button className="r1 c1 scientific-operator" onClick={()=>handleInput('(')}>(</button>
            <button className="r2 c1 scientific-operator" onClick={()=>handleInput(')')}>)</button>
            <button className="r3 c1 scientific-operator" onClick={()=>handleInput('^')}>^</button>
            <button className="r4 c1 scientific-operator" style={{fontSize: '.5rem'}} onClick={()=>handleInput('%')}>Remainder</button>
            <button className="r1 c2 special-value" onClick={()=>handleInput('π')}>π</button>
            <button className="r1 c3 special-value" onClick={()=>handleInput('e')}>e</button>
            <button className="r2 c23 trigonometric" onClick={()=>handleInput('sin')}>sin</button>
            <button className="r3 c23 trigonometric" onClick={()=>handleInput('cos')}>cos</button>
            <button className="c4 c23 trigonometric" onClick={()=>handleInput('tan')}>tan</button>
          </div>
        </div>
      </div>
    </>
  )
}

export default App

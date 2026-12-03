import { useState,useEffect, use } from 'react'
import './App.css'
import {addTask} from './assets/services/api'

function App() {

  // useEffect(()=>{
    const addTaskForm = document.getElementById('addTaskForm');
    // const idTask = document.getElementById('idTask');
    // const taskInp = document.getElementById('taskInp');
    // const dateInp = document.getElementById('dateInp');

    const [id, setId] = useState(1);
    const [task, setTask] = useState('');
    const [date, setDate] = useState('');


    const eventForm = (e)=>{
      e.preventDefault();
        addTask({
          id:id,
          task:task,
          date:date
        });
    };

    // addTaskForm.addEventListener('click',eventForm);

  //   return addTaskForm.removeEventListener('click',eventForm);

  // });
  

  return (
    <>
      
      <form id='addTaskForm' onSubmit={eventForm}>

        <input type="hidden" name="id" id='idTask' value={1}/>
        <br />
        <label htmlFor="taskInp">Task: </label>
        <input type="text" name="task" id="taskInp" onChange={(e)=>{setTask(e.target.value)}}/>
        <br />
        <br />
        <label htmlFor="dateInp">Date: </label>
        <input type="datetime-local" name="taskDate" id="dateInp" onChange={(e)=>{setDate(e.target.value)}} />
        <br />
        <br />
        <button id='addBtn'>Add</button>
      </form>
    </>
  )
}

export default App

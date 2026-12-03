import React from 'react';
import Samples from './components/Samples.jsx';
import Timesheet from './components/Timesheet.jsx';
import MixCalculator from './components/MixCalculator';
import CreateJob from './components/CreateJob.jsx';
import ProjectData from './components/ProjectData.jsx';
import { Link, Routes, Route } from 'react-router-dom';
import './css/App.css';
import './css/buttons.css';
import './css/tags.css';
import './css/modals.css';
import './css/grids.css';

const BASE_URL = 'http://localhost:3000/api';

function App() {
  const employeeId = 276067;

  return(
    <div className='app-main'>
      
      <nav className='nav-link-btns'>
        <Link to='/'><button className='btn'>Timesheet</button></Link>
        <Link to='/project_database'><button className='btn'>Project Data</button></Link>
        <Link to='/create-job'><button className='btn'>Create Job</button></Link>
        <Link to='/samples'><button className='btn'>Samples</button></Link>
        <Link to='/mix-calculator'><button className='btn'>Mix Calculator</button></Link>
      </nav>
      <Routes>
        <Route path='/' element={<Timesheet BASE_URL={BASE_URL} employeeId={employeeId}/>}/>
        <Route path='/project_database' element={<ProjectData BASE_URL={BASE_URL} />}/>
        <Route path='/create-job' element={<CreateJob BASE_URL={BASE_URL} />}/>
        <Route path='/samples' element={<Samples BASE_URL={BASE_URL}/>}/>
        <Route path='/mix-calculator' element={<MixCalculator />}/>
      </Routes>
    </div>
  )
}

export default App;
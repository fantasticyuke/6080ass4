import React from 'react';
import { BrowserRouter, Routes, Route,Link } from 'react-router-dom';
import './App.css';


const Register = () => {
  return <div>Register</div>;
};

const Login = () => {
  return <div>Login</div>;
};

const Home = () => {
  return <div>Home</div>;
};

const Navigation = () => {
  return (
    <>
    <span><Link to = "/login" >Login</Link></span>
    <span><Link to = "/register" >Register</Link></span>
    </>
  );
};


function App() {
  return (
    <>
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>

    </>
  );
}

export default App;

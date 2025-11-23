import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
  return <div>Navigation</div>;
};

function App() {
  return (
    <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
    </BrowserRouter>
  );
}

export default App;

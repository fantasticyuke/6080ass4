import React from 'react';
import { BrowserRouter, Routes, Route,Link } from 'react-router-dom';
import './App.css';


const Register = () => {
  return (
  <div>
    <h1>Register</h1>
    <form>
      <input type="text" placeholder="Username" />
      <br />
      <input type="password" placeholder="Password" />
      <br />
      <button type="submit">Register</button>
      <br />
      <Link to = "/login" >Already have an account? Login</Link>
    </form>
    </div> );

};

const Login = () => {
  return (<div>
      <h1>Login</h1>
      <form>
        <input type="text" placeholder="Username" />
        <br />
        <input type="password" placeholder="Password" />
        <br />
        <button type="submit">Login</button>
        <br />
        <Link to = "/register" >Don't have an account? Register</Link>
        <br />
      </form>
    </div>);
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

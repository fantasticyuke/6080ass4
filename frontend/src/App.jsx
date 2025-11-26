import React from 'react';
import { BrowserRouter, Routes, Route,Link,Navigate,useNavigate } from 'react-router-dom';
import './App.css';
import { Container, TextField, Button, Typography, Paper, Box , Grid, Alert} from '@mui/material';
import { useState,useEffect} from 'react';
import axios from 'axios';
import Dashboard from './Dashboard';



const Register = () => {
  const [email, setEmail] = useState('');
  const [name, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm_password, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  
  const SubmitRegister = async (e) => {
    e.preventDefault();
    setError(''); 
    if (password !== confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    try {
      const response = await axios.post('http://localhost:5005/user/auth/register', { email, name, password });
      localStorage.setItem('token', response.data.token);
      console.log(response);
      window.location.href = '/dashboard';
    } catch (error) {
      console.error(error);
      if (error.response && error.response.data && error.response.data.error) {
        setError(error.response.data.error);
      } else {
        setError('Registration failed. Please try again.');
      }
    }
  };
  
  return (
  <Container maxWidth = "sm">
    <h1>Register</h1>
    {error && (
      <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
        {error}
      </Alert>
    )}
    <form onSubmit={SubmitRegister}>
      <TextField id="email" type="text" label="Email" placeholder="Email" margin = 'normal' fullWidth  value = {email} onChange = {e => setEmail(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.form.requestSubmit(); }}/>
      <TextField id="name" type="text" label="name" placeholder="name" margin = 'normal' fullWidth value = {name} onChange = {e => setUsername(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.form.requestSubmit(); }}/>
      
      <TextField id="password" type="password" label="Password" placeholder="Password" margin = 'normal' fullWidth 
      value = {password} onChange = {e => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.form.requestSubmit(); }}/>
      <TextField id="confirm_password" type="password" label="Confirm Password" placeholder="Confirm Password" margin = 'normal' fullWidth 
      value = {confirm_password} onChange = {e => setConfirmPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.form.requestSubmit(); }}/>
      
      <Button type="submit" variant = 'contained' color = 'primary' fullWidth sx={{ mt: 4, mb: 3 }}>Register</Button>
      <Grid container justifyContent = "center">
        <Link to = "/login"  >Already have an account? Login</Link>
      </Grid>
    </form>
  </Container> );
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const SubmitLogin = async (e) => {
    e.preventDefault();
    setError(''); 
    try {
      const response = await axios.post('http://localhost:5005/user/auth/login', { email, password });
      localStorage.setItem('token', response.data.token);
      console.log(response);
      window.location.href = '/dashboard';
    } catch (error) {
      console.error(error);
      if (error.response && error.response.data && error.response.data.error) {
        setError(error.response.data.error);
      } else {
        setError('Login failed. Wrong email or password.');
      }
    }
  };
  
  return (<Container maxWidth = "sm">
      <h1>Login</h1>
      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <form onSubmit={SubmitLogin}>
        <TextField id="email" type="text" label="Email" placeholder="Email" margin = 'normal' fullWidth value = {email} onChange = {e => setEmail(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.form.requestSubmit(); }}/>
        <TextField id="password" type="password" label="Password" placeholder="Password" margin = 'normal' fullWidth value = {password} onChange = {e => setPassword(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.form.requestSubmit(); }}/>
        <Button type="submit" variant = 'contained' color = 'primary' fullWidth sx={{ mt: 4, mb: 3 }}>Login</Button>
        <Grid container justifyContent = "center">
          <Link to = "/register" >Don't have an account? Register</Link>
        </Grid>
        <br />
      </form>
    </Container>);
};

const Home = () => {
  return <div>Home</div>;
};

const Navigation = () => {
  const [token,setToken] = useState(null);
  useEffect(() => {
    if (localStorage.getItem('token')) {
      setToken(localStorage.getItem('token'));
    }
  }, []);
  console.log("token",token);
  return (
    <>
    {token ? <Navigate to="/dashboard" /> : (
      <>
        <span><Link to = "/login" >Login</Link></span>
        <span><Link to = "/register" >Register</Link></span>
      </>
  )}
    </>
  );
};




function App() {
 
  return (
    <>
        <Navigation />
          <>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Routes>

            
          </>

    </>)
}

export default App;

import React from 'react';
import { BrowserRouter, Routes, Route,Link } from 'react-router-dom';
import './App.css';
import { Container, TextField, Button, Typography, Paper, Box , Grid, Alert} from '@mui/material';
import { useState } from 'react';




const Register = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  console.log(email, username, password);
  return (
  <Container maxWidth = "sm">
    <h1>Register</h1>
    <form>
      <TextField id="email" type="text" label="Email" placeholder="Email" margin = 'normal' fullWidth  value = {email} onChange = {e => setEmail(e.target.value)}/>
      <TextField id="username" type="text" label="Username" placeholder="Username" margin = 'normal' fullWidth value = {username} onChange = {e => setUsername(e.target.value)}/>
      
      <TextField id="password" type="password" label="Password" placeholder="Password" margin = 'normal' fullWidth value = {password} onChange = {e => setPassword(e.target.value)}/>
      
      <Button type="submit" variant = 'contained' color = 'primary' fullWidth sx={{ mt: 4, mb: 3 }} onClick = {SubmitRegister}>Register</Button>
      <Link to = "/login"  >Already have an account? Login</Link>
    </form>
  </Container> );
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return (<Container maxWidth = "sm">
      <h1>Login</h1>
      <form>
        <TextField id="email" type="text" label="Email" placeholder="Email" margin = 'normal' fullWidth value = {email} onChange = {e => setEmail(e.target.value)}/>
        <TextField id="password" type="password" label="Password" placeholder="Password" margin = 'normal' fullWidth value = {password} onChange = {e => setPassword(e.target.value)}/>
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
  return (
    <>
    <span><Link to = "/login" >Login</Link></span>
    <span><Link to = "/register" >Register</Link></span>
    </>
  );
};


const SubmitRegister = () => {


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

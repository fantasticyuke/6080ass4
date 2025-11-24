import React from 'react';
import { BrowserRouter, Routes, Route,Link } from 'react-router-dom';
import './App.css';
import { Container, TextField, Button, Typography, Paper, Box } from '@mui/material';

const Register = () => {
  return (
  <Container maxWidth = "sm">
    <h1>Register</h1>
    <form>
      <TextField type="text" placeholder="Username" margin = 'normal' fullWidth/>
      <br />
      <TextField type="password" placeholder="Password" margin = 'normal' fullWidth/>
      <br />
      <Button type="submit" variant = 'contained' color = 'primary' fullWidth sx={{ mt: 4, mb: 3 }}>Register</Button>
      <br />
      <Link to = "/login"  >Already have an account? Login</Link>
    </form>
    </Container> );

};

const Login = () => {
  return (<Container maxWidth = "sm">
      <h1>Login</h1>
      <form>
        <TextField type="text" placeholder="Username" margin = 'normal' fullWidth/>
        <br />
        <TextField type="password" placeholder="Password" margin = 'normal' fullWidth/>
        <br />
        <Button type="submit" variant = 'contained' color = 'primary' fullWidth sx={{ mt: 4, mb: 3 }}>Login</Button>
        <br />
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

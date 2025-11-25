import { BrowserRouter, Routes, Route,Link,useNavigate } from 'react-router-dom';
import './App.css';
import { Container, TextField, Button, Typography, Paper, Box , Grid, Alert} from '@mui/material';
import { useState,useEffect} from 'react';


const Dashboard = () => {

    const logout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };
  return <div>Dashboard</div>;
  <Button onClick={logout}>Logout</Button>  
};

export default Dashboard;
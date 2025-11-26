import { useNavigate } from 'react-router-dom';
import { Button } from '@mui/material';
import { useEffect, useState } from 'react';
import axios from 'axios';


const Dashboard = () => {
    const navigate = useNavigate();
    const [token, setToken] = useState(localStorage.getItem('token'));
    
    useEffect(() => {
        if (!token) {
            navigate('/login');
        }
    }, [token, navigate]);
    
    useEffect(() => {
        const interval = setInterval(() => {
            const currentToken = localStorage.getItem('token');
            setToken(currentToken);
        }, 1000);
        
        return () => clearInterval(interval);
    }, []);

    const logout = async () => {
        try {
            await axios.post('http://localhost:5005/user/auth/logout', {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (error) {
            console.error(error);
        } finally {
            localStorage.removeItem('token');
            setToken(null);
        }
    };
    
    return (
        <>
            <h1>Dashboard</h1>
            <Button type = "button" variant="contained" onClick={logout}>Logout</Button>  
        </>
    );
};  
export default Dashboard;
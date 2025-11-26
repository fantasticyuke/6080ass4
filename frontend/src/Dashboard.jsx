import { useNavigate } from 'react-router-dom';
import { Button } from '@mui/material';
import { useEffect } from 'react';
import axios from 'axios';


const Dashboard = () => {
    const navigate = useNavigate();
    
    useEffect(() => {
        if (!localStorage.getItem('token')) {
            navigate('/login');
        }
    }, [navigate]);

    const logout = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5005/user/auth/logout', {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (error) {
            console.error(error);
        } finally {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
    };
    
    return (
        <>
            <h1>Dashboard</h1>
            <Button variant="contained" onClick={logout}>Logout</Button>  
        </>
    );
};  
export default Dashboard;
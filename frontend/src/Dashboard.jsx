import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Container, TextField, Button, Typography, Paper, Box, Grid, Alert, AppBar, Toolbar } from '@mui/material';
const Listing = () => {

    const getListings = async () => {
        try{
            const response = await axios.get('http://localhost:5005/listings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log(response.data);
        } catch (error) {
            console.error(error);
        }
    }
    useEffect(() => {
        getListings();
    }, []);
  
    return (
        <div>
            
            <h1>Listing</h1>
            <response.data.map((listing) => (
        </div>
    );
};

const NewListing = async () => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [title, setTitle] = useState('');
    const [address, setAddress] = useState('');
    const [price, setPrice] = useState('');
    const [thumbnail, setThumbnail] = useState('');
    const [metadata, setMetadata] = useState('');

    const navigate = useNavigate();
    const createListing = async () => {
        try{
            const response = await axios.post('http://localhost:5005/listings/new', {body: {title, address, price, thumbnail, metadata}}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log(response.data);
        } catch (error) {
            console.error(error);
        }
    }
    return (
        <div>
            <TextField label="Title" value={title} onChange={e => setTitle(e.target.value)} />
            <TextField label="Address" value={address} onChange={e => setAddress(e.target.value)} />
            <TextField label="Price" value={price} onChange={e => setPrice(e.target.value)} />
            <TextField label="Thumbnail" value={thumbnail} onChange={e => setThumbnail(e.target.value)} />
            <TextField label="Metadata" value={metadata} onChange={e => setMetadata(e.target.value)} />
            <Button variant="contained" color="primary" onclick={createListing} >Create Listing</Button>

        </div>
    );
};
const MyListing = async () => {
    const navigate = useNavigate();
    try{
        const response = await axios.get('http://localhost:5005/listing/my', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log(response.data);
    } catch (error) {
        console.error(error);
    }

    const [listings, setListings] = useState([]);
    return (
        <div>
            <Button variant="contained" color="primary" onClick={() => navigate('/dashboard/listing/new')}>
                Create New Listing
            </Button>


            <h1>My Listing</h1>
        </div>
    );
};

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

    return (
        <>
            <h1>Dashboard</h1>
            <p>Welcome to your dashboard!</p>
        </>
    );
};  
export { Listing, MyListing, Dashboard };

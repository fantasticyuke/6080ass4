import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import './App.css';
import { Container, TextField, Button, Typography, Paper, Box, Grid, Alert, AppBar, Toolbar, IconButton, Menu, MenuItem, useMediaQuery, useTheme } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Dashboard, Listing, MyListing, NewListing, ListingDetail, EditListing, MyListingDetail, MyListingBookings } from './Dashboard';
import { LandingPage } from './Landing';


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
      localStorage.setItem('userEmail', email);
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
  <Container maxWidth = "sm" sx={{ px: { xs: 1, sm: 3 } }}>
    <Typography variant="h4" component="h1" sx={{ mt: 2, mb: 2 }}>Register</Typography>
    {error && (
      <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
        {error}
      </Alert>
    )}
    <form onSubmit={SubmitRegister}>
      <TextField id="email" type="email" label="Email" placeholder="Email" margin = 'normal' fullWidth  value = {email} onChange = {e => setEmail(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.form.requestSubmit(); }}/>
      <TextField id="name" type="text" label="Name" placeholder="Name" margin = 'normal' fullWidth value = {name} onChange = {e => setUsername(e.target.value)}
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
      localStorage.setItem('userEmail', email);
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
  
  return (<Container maxWidth = "sm" sx={{ px: { xs: 1, sm: 3 } }}>
      <Typography variant="h4" component="h1" sx={{ mt: 2, mb: 2 }}>Login</Typography>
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
        <Button type="submit" variant = 'outlined' color = 'primary' fullWidth sx={{ mt: 4, mb: 3 }}>Login</Button>
        <Grid container justifyContent = "center">
          <Link to = "/register" >Don't have an account? Register</Link>=
        </Grid>
        <br />
      </form>
    </Container>);
};

const Home = () => {
  return <div>Home</div>;
};

const Navigation = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setToken(localStorage.getItem('token'));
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
      localStorage.removeItem('userEmail');
      setToken(null);
      navigate('/login');
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
    const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNavClick = (path) => {
    navigate(path);
    handleMenuClose();
  };

  const handleLogoutClick = () => {
    logout();
    handleMenuClose();
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      padding: { xs: '8px', sm: '10px' }, 
      backgroundColor: '#f5f5f5', 
      marginBottom: '20px', 
      alignItems: 'center' 
    }}>
        <Typography 
          variant="h6" 
          sx={{ 
            fontWeight: 'bold', 
            fontSize: { xs: '18px', sm: '20px' }, 
            cursor: 'pointer' 
          }} 
          onClick={() => navigate('/')}
        >
          Airbrb
        </Typography>
        
        <div>
          {isMobile ? (
            <>
              <IconButton edge="start" color="inherit" aria-label="menu" onClick={handleMenuOpen}>
                <MenuIcon />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                {token ? (
                  [
                    <MenuItem key="all" onClick={() => handleNavClick('/dashboard/listing')}>All Listings</MenuItem>,
                    <MenuItem key="my" onClick={() => handleNavClick('/dashboard/mylisting')}>My Listings</MenuItem>,
                    <MenuItem key="logout" onClick={handleLogoutClick}>Logout</MenuItem>
                  ]
                ) : (
                  [
                    <MenuItem key="login" onClick={() => handleNavClick('/login')}>Login</MenuItem>,
                    <MenuItem key="register" onClick={() => handleNavClick('/register')}>Register</MenuItem>
                  ]
                )}
              </Menu>
            </>
          ) : (
            token ? (
              <>
                <Button color="primary" onClick={() => navigate('/dashboard/listing')}>All Listings</Button>
                <Button color="primary" onClick={() => navigate('/dashboard/mylisting')}>My Listings</Button>
                <Button color="secondary" onClick={logout}>Logout</Button>
              </>
            ) : (
              <>
                <Button color="primary" onClick={() => navigate('/login')}>Login</Button>
                <Button color="primary" onClick={() => navigate('/register')}>Register</Button>
              </>
            )
          )}
        </div>
    </Box>
  );
};

function App() {
  return (
    <>
        <Navigation />
        <Routes>
          <Route path="/" element={<Listing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/listing" element={<Listing />} />
          <Route path="/dashboard/mylisting" element={<MyListing />} />
          <Route path="/dashboard/mylisting/new" element={<NewListing />} />
          <Route path="/dashboard/mylisting/:id" element={<MyListingDetail />} />
          <Route path="/dashboard/mylisting/edit/:id" element={<EditListing />} />
          <Route path="/dashboard/mylisting/bookings/:id" element={<MyListingBookings />} />
          <Route path="/listing/:id" element={<ListingDetail />} />
          <Route path="/landing" element={<LandingPage />} />
  
        </Routes>
    </>)
}

export default App;

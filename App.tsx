import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import AddItem from './pages/AddItem';
import Categories from './pages/Categories';
import { AppRoute } from './types';

// Layout wrapper to handle Navbar visibility
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const showNav = location.pathname !== AppRoute.ADD;

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen shadow-2xl relative">
      {children}
      {showNav && <NavBar />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path={AppRoute.HOME} element={<Home />} />
          <Route path={AppRoute.ADD} element={<AddItem />} />
          <Route path={AppRoute.CATEGORIES} element={<Categories />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
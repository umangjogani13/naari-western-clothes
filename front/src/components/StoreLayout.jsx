import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const StoreLayout = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col justify-between overflow-x-hidden">
      <div>
        <Header />
        <main className="pt-[110px] md:pt-[120px] min-h-[calc(100vh-250px)]">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default StoreLayout;

import React from 'react';
import { NavLink } from 'react-router-dom';
import { AppRoute } from '../types';
import { HomeIcon, PlusIcon, GridIcon } from './Icon';

const NavBar: React.FC = () => {
  const getLinkClass = ({ isActive }: { isActive: boolean }) => 
    `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-primary' : 'text-gray-400'}`;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-between items-center z-50 max-w-md mx-auto right-0 pb-[env(safe-area-inset-bottom)]">
      <div className="flex w-full h-16 items-center justify-between">
        <NavLink to={AppRoute.HOME} className={getLinkClass}>
            <HomeIcon className="w-6 h-6" />
            <span className="text-[10px] font-medium">首页</span>
        </NavLink>
        
        <NavLink to={AppRoute.ADD} className={getLinkClass}>
            <div className="bg-primary text-white p-3 rounded-full -mt-6 shadow-lg border-4 border-gray-50">
            <PlusIcon className="w-6 h-6" />
            </div>
        </NavLink>

        <NavLink to={AppRoute.CATEGORIES} className={getLinkClass}>
            <GridIcon className="w-6 h-6" />
            <span className="text-[10px] font-medium">分类</span>
        </NavLink>
      </div>
    </div>
  );
};

export default NavBar;
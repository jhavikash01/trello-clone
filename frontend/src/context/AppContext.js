import React, { createContext, useContext, useState, useEffect } from 'react';
import { memberAPI } from '../utils/api';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [currentMember, setCurrentMember] = useState(null);
  const [allMembers, setAllMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([memberAPI.getMe(), memberAPI.getAll()])
      .then(([meRes, allRes]) => {
        setCurrentMember(meRes.data);
        setAllMembers(allRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppContext.Provider value={{ currentMember, allMembers, loading }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

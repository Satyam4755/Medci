import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user?._id) {
      const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5006', {
        withCredentials: true,
        transports: ['websocket', 'polling'],
        query: {
          userId: user._id,
          role: user.role,
        },
      });

      setSocket(newSocket);

      return () => newSocket.close();
    } else {
      setSocket((prev) => {
        if (prev) prev.close();
        return null;
      });
    }
  }, [user?._id, user?.role]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:5000';
    
    const newSocket = io(WS_URL, {
      auth: {
        token,
      },
      query: {
        userId: user._id,
      },
    });

    newSocket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
      setIsConnected(false);
    };
  }, [token, user]);

  const emit = (event, data) => {
    if (socket && isConnected) {
      socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit:', event);
    }
  };

  const on = (event, callback) => {
    if (socket) {
      socket.on(event, callback);
      return () => socket.off(event, callback);
    }
    return () => {};
  };

  const joinGroup = (groupId) => {
    if (socket && isConnected) {
      socket.emit('join-group', groupId);
    }
  };

  const leaveGroup = (groupId) => {
    if (socket && isConnected) {
      socket.emit('leave-group', groupId);
    }
  };

  const sendMessage = (groupId, message) => {
    if (socket && isConnected && user) {
      socket.emit('send-message', {
        groupId,
        userId: user._id,
        username: user.username,
        message,
      });
    }
  };

  const value = {
    socket,
    isConnected,
    emit,
    on,
    joinGroup,
    leaveGroup,
    sendMessage,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
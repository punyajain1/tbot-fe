'use client';

import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Price } from '@/types';

interface UseWebSocketReturn {
  socket: Socket | null;
  connected: boolean;
  prices: Record<string, Price>;
  subscribe: (symbols: string[]) => void;
  unsubscribe: () => void;
  getPrice: (symbol: string) => void;
}

export function useWebSocket(url = 'http://localhost:3001'): UseWebSocketReturn {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [prices, setPrices] = useState<Record<string, Price>>({});

  useEffect(() => {
    const socketInstance = io(url, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socketInstance.on('connect', () => {
      console.log('Connected to WebSocket:', socketInstance.id);
      setConnected(true);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('Disconnected from WebSocket:', reason);
      setConnected(false);
    });

    socketInstance.on('priceData', (data: Price) => {
      setPrices(prev => ({
        ...prev,
        [data.symbol]: data
      }));
    });

    socketInstance.on('priceUpdate', (priceUpdates: Price[]) => {
      const priceMap: Record<string, Price> = {};
      priceUpdates.forEach(price => {
        priceMap[price.symbol] = price;
      });
      setPrices(prev => ({ ...prev, ...priceMap }));
    });

    socketInstance.on('priceError', (error: { symbol: string; message: string }) => {
      console.error(`Price error for ${error.symbol}:`, error.message);
    });

    socketInstance.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [url]);

  const subscribe = useCallback((symbols: string[]) => {
    if (socket && connected) {
      socket.emit('subscribe', symbols);
    }
  }, [socket, connected]);

  const unsubscribe = useCallback(() => {
    if (socket && connected) {
      socket.emit('unsubscribe');
    }
  }, [socket, connected]);

  const getPrice = useCallback((symbol: string) => {
    if (socket && connected) {
      socket.emit('getPrice', symbol);
    }
  }, [socket, connected]);

  return {
    socket,
    connected,
    prices,
    subscribe,
    unsubscribe,
    getPrice,
  };
}
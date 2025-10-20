'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bot, Send, TrendingUp, TrendingDown, Target, AlertTriangle, Clock } from 'lucide-react';
import { AgentRecommendation } from '@/types';
import { apiClient } from '@/lib/api/client';
import { formatPrice, formatTimeAgo, getActionColor, getConfidenceColor, getRiskLevelColor } from '@/lib/utils';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

interface ChatMessage {
  id: string;
  type: 'user' | 'agent';
  message: string;
  timestamp: string;
}

export function AgentPanel() {
  const [recommendations, setRecommendations] = useState<AgentRecommendation[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [analysisSymbol, setAnalysisSymbol] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [chatting, setChatting] = useState(false);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getRecommendations();
      setRecommendations(data);
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!analysisSymbol.trim()) return;

    try {
      setAnalyzing(true);
      const result = await apiClient.analyzeSymbol(analysisSymbol.toUpperCase());
      
      // Add to recommendations list
      setRecommendations(prev => [result.recommendation, ...prev]);
      setAnalysisSymbol('');
    } catch (error) {
      console.error('Failed to analyze symbol:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: chatInput,
      timestamp: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setChatting(true);

    try {
      const result = await apiClient.chatWithAgent(chatInput);
      
      const agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        message: result.response,
        timestamp: new Date().toISOString()
      };

      setChatMessages(prev => [...prev, agentMessage]);
    } catch (error) {
      console.error('Failed to chat with agent:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        message: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setChatting(false);
    }
  };

  const renderRecommendations = () => {
    if (loading) {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <div className="h-6 w-20 bg-muted/50 rounded animate-pulse-subtle" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-4 w-32 bg-muted/50 rounded animate-pulse-subtle" />
                <div className="h-16 w-full bg-muted/50 rounded animate-pulse-subtle" />
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    if (recommendations.length === 0) {
      return (
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardContent className="text-center py-12">
            <Bot className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No Recommendations</h3>
            <p className="text-muted-foreground mb-4">Analyze a symbol to get AI-powered trading recommendations.</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {recommendations.map((rec, index) => (
          <motion.div key={rec.id || index} variants={item}>
            <Card className="bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-all duration-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{rec.symbol}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge className={getActionColor(rec.action)}>
                      {rec.action === 'BUY' && <TrendingUp className="h-3 w-3 mr-1" />}
                      {rec.action === 'SELL' && <TrendingDown className="h-3 w-3 mr-1" />}
                      {rec.action === 'HOLD' && <Target className="h-3 w-3 mr-1" />}
                      {rec.action}
                    </Badge>
                    <Badge variant="outline" className={getConfidenceColor(rec.confidence)}>
                      {(rec.confidence * 100).toFixed(0)}% confidence
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-muted-foreground">Risk:</span>
                      <Badge variant="outline" className={`ml-1 ${getRiskLevelColor(rec.riskLevel)}`}>
                        {rec.riskLevel}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">{rec.timeframe.replace('_', ' ')}</span>
                    </div>
                  </div>
                  {rec.priceAtRecommendation && (
                    <div className="text-right">
                      <p className="text-muted-foreground text-xs">Price at analysis</p>
                      <p className="font-mono">{formatPrice(rec.priceAtRecommendation)}</p>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm leading-relaxed">{rec.reasoning}</p>
                </div>

                {rec.targets && (
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center p-2 bg-success/10 rounded">
                      <p className="text-muted-foreground">Entry</p>
                      <p className="font-mono text-success">{formatPrice(rec.targets.entry)}</p>
                    </div>
                    <div className="text-center p-2 bg-destructive/10 rounded">
                      <p className="text-muted-foreground">Stop Loss</p>
                      <p className="font-mono text-destructive">{formatPrice(rec.targets.stopLoss)}</p>
                    </div>
                    <div className="text-center p-2 bg-warning/10 rounded">
                      <p className="text-muted-foreground">Take Profit</p>
                      <p className="font-mono text-warning">{formatPrice(rec.targets.takeProfit)}</p>
                    </div>
                  </div>
                )}

                {(rec.createdAt || rec.timestamp) && (
                  <div className="text-xs text-muted-foreground">
                    {formatTimeAgo(rec.createdAt || rec.timestamp!)}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    );
  };

  const renderChat = () => {
    return (
      <div className="space-y-4">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              Chat with AI Agent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Chat Messages */}
              <div className="h-96 overflow-y-auto space-y-3 p-4 border rounded-lg bg-muted/20">
                {chatMessages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Bot className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Start a conversation with the AI trading agent</p>
                  </div>
                ) : (
                  chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          msg.type === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{msg.message}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {formatTimeAgo(msg.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                {chatting && (
                  <div className="flex justify-start">
                    <div className="bg-muted p-3 rounded-lg">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
                        <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                        <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleChat} className="flex gap-2">
                <Input
                  placeholder="Ask about trading strategies, market analysis, or portfolio advice..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={chatting}
                  className="flex-1"
                />
                <Button type="submit" disabled={chatting || !chatInput.trim()} className="gap-2">
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Analysis Form */}
      <motion.div variants={item}>
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAnalyze} className="flex gap-2">
              <Input
                placeholder="Enter symbol for AI analysis (e.g., BTC-USD)"
                value={analysisSymbol}
                onChange={(e) => setAnalysisSymbol(e.target.value)}
                disabled={analyzing}
                className="flex-1"
              />
              <Button type="submit" disabled={analyzing || !analysisSymbol.trim()} className="gap-2">
                {analyzing ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                Analyze
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Content Tabs */}
      <motion.div variants={item}>
        <Tabs defaultValue="recommendations" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 bg-muted/50">
            <TabsTrigger value="recommendations">
              Recommendations ({recommendations.length})
            </TabsTrigger>
            <TabsTrigger value="chat">
              Chat ({chatMessages.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recommendations">
            {renderRecommendations()}
          </TabsContent>

          <TabsContent value="chat">
            {renderChat()}
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
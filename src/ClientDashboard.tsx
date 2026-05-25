import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Package, MessageCircle, LogOut, Clock, Send, Calendar } from 'lucide-react';
import { collection, query, orderBy, onSnapshot, where, addDoc, serverTimestamp, doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth, logout } from './firebase';

export default function ClientDashboard({ user, onClose, onOpenChat }: { user: any, onClose: () => void, onOpenChat: () => void }) {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'messages'>('orders');
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      const q = query(
        collection(db, 'inquiries'), 
        where('clientId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const inqs: any[] = [];
        snapshot.forEach((doc) => inqs.push({ id: doc.id, ...doc.data() }));
        setInquiries(inqs);
      }, (err) => {
        console.error("Error fetching client inquiries: ", err);
      });
      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      // Ensure chat doc exists
      const initChat = async () => {
        try {
          const chatRef = doc(db, 'chats', user.uid);
          const snap = await getDoc(chatRef);
          if (!snap.exists()) {
            await setDoc(chatRef, {
              clientId: user.uid,
              clientName: user.displayName || 'Client',
              clientEmail: user.email,
              updatedAt: serverTimestamp()
            });
          }
        } catch(e) {
          console.error("Error creating chat doc", e);
        }
      };
      initChat();

      const q = query(collection(db, 'chats', user.uid, 'messages'), orderBy('createdAt', 'asc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs: any[] = [];
        snapshot.forEach((doc) => msgs.push({ id: doc.id, ...doc.data() }));
        setMessages(msgs);
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }, (err) => {
        console.error("Error fetching messages: ", err);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    
    const text = newMessage.trim();
    setNewMessage('');
    
    try {
      await addDoc(collection(db, 'chats', user.uid, 'messages'), {
        text,
        senderId: user.uid,
        senderRole: 'client',
        createdAt: serverTimestamp()
      });
      // Update chat thread updatedAt
      await setDoc(doc(db, 'chats', user.uid), {
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      console.error("Error sending message", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] bg-[var(--color-bg)] flex flex-col font-sans"
    >
      <div className="p-6 border-b border-ink flex items-center justify-between bg-[var(--color-ink)] text-white">
        <h2 className="title-text text-3xl">My Dashboard</h2>
        <div className="flex items-center gap-6">
          <span className="text-xs uppercase tracking-widest font-semibold opacity-60 px-4 border-r border-white/20 mr-2 hidden sm:inline">{user.email}</span>
          <button onClick={() => { logout(); onClose(); }} className="text-xs uppercase tracking-widest font-bold hover:text-[var(--color-accent)] transition-colors flex items-center gap-2">
            <LogOut size={16} /> Logout
          </button>
          <button 
            onClick={onClose} 
            className="hover:opacity-50 transition-opacity p-2 text-white"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-10 max-w-7xl mx-auto w-full flex flex-col md:flex-row gap-10">
        
        {/* Sidebar / Profile Area */}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="border border-ink p-8 bg-[var(--color-surface)] text-center">
            <div className="w-20 h-20 bg-[var(--color-ink)] text-[var(--color-bg)] rounded-full mx-auto flex items-center justify-center font-serif text-3xl mb-4">
              {user.email?.[0].toUpperCase()}
            </div>
            <h3 className="font-serif text-2xl mb-1">{user.displayName || 'Client'}</h3>
            <p className="text-sm opacity-60 mb-6 truncate">{user.email}</p>
            
            <button 
              onClick={() => {
                setActiveTab('messages');
              }}
              className="w-full py-4 bg-[var(--color-ink)] text-white text-[10px] uppercase tracking-widest font-bold hover:opacity-90 flex items-center justify-center gap-2"
            >
              <MessageCircle size={16} /> Contact Artisan
            </button>
          </div>

          <div className="border border-ink p-8 bg-[var(--color-surface)]">
            <h4 className="text-[10px] uppercase tracking-widest font-bold mb-4 border-b border-ink pb-2">Account Summary</h4>
            <div className="flex justify-between items-center py-2 border-b border-ink/10">
              <span className="text-sm opacity-60">Total Orders</span>
              <span className="font-serif text-xl">{inquiries.length}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm opacity-60">Total Messages</span>
              <span className="font-serif text-xl">{messages.length}</span>
            </div>
          </div>
        </div>

        {/* Main Content / Activity Area */}
        <div className="w-full md:w-2/3 flex flex-col">
          <div className="flex border-b border-ink mb-8 overflow-x-auto hide-scrollbar">
            <button 
              onClick={() => setActiveTab('orders')}
              className={`pb-4 px-6 font-serif text-2xl flex items-center gap-3 whitespace-nowrap ${activeTab === 'orders' ? 'border-b-2 border-ink' : 'opacity-50 hover:opacity-100'}`}
            >
              <Package size={24} /> My Orders
            </button>
            <button 
              onClick={() => setActiveTab('messages')}
              className={`pb-4 px-6 font-serif text-2xl flex items-center gap-3 whitespace-nowrap ${activeTab === 'messages' ? 'border-b-2 border-ink' : 'opacity-50 hover:opacity-100'}`}
            >
              <MessageCircle size={24} /> Chat History
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'orders' && (
              <motion.div 
                key="orders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1"
              >
              {inquiries.length === 0 ? (
                <div className="text-center py-24 border border-ink bg-[var(--color-surface)]/5 opacity-50 flex flex-col items-center justify-center">
                  <Clock size={48} className="mb-4 opacity-20" />
                  <p className="text-sm uppercase tracking-widest font-semibold">You have no active orders.</p>
                  <button onClick={onClose} className="mt-6 border-b border-ink text-sm pb-1 hover:opacity-70">Browse Packages</button>
                </div>
              ) : (
                <motion.div 
                  className="space-y-6"
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: { staggerChildren: 0.1 }
                    }
                  }}
                >
                  {inquiries.map((inq) => (
                    <motion.div key={inq.id} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="border border-ink p-6 bg-[var(--color-surface)] flex flex-col md:flex-row gap-6 relative">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="inline-block px-3 py-1 bg-black/5 text-[10px] uppercase tracking-widest font-bold">
                            {inq.packageCategory}
                          </span>
                          {inq.status && (
                            <span className={`inline-block px-3 py-1 text-[10px] uppercase tracking-widest font-bold border ${inq.status === 'completed' ? 'border-green-500 text-green-600 bg-green-50' : inq.status === 'in-progress' ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-orange-500 text-orange-600 bg-orange-50'}`}>
                              {inq.status}
                            </span>
                          )}
                        </div>
                        <h4 className="font-serif text-2xl mb-2">{inq.packageName} ({inq.packagePrice})</h4>
                        <p className="text-sm opacity-60 font-light line-clamp-2 mb-4">{inq.details}</p>
                        <div className="text-xs font-semibold uppercase tracking-widest opacity-40 flex flex-wrap items-center gap-4 mt-auto">
                          <div className="flex items-center gap-1">
                            <Clock size={12} /> {inq.createdAt?.toDate().toLocaleDateString()}
                          </div>
                          {inq.estimatedStartDate && (
                            <div className="flex items-center gap-1">
                              <span className="font-bold">Start:</span>
                              {inq.estimatedStartDate.toDate().toLocaleDateString()}
                            </div>
                          )}
                          {inq.deadline && (
                            <div className="flex items-center gap-1 text-[var(--color-accent)] opacity-100">
                              <Calendar size={12} /> <span className="font-bold">Deadline:</span>
                              {inq.deadline.toDate().toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="w-full md:w-32 flex flex-col justify-end">
                        <button 
                          onClick={() => setActiveTab('messages')}
                          className="border border-ink px-4 py-3 text-[10px] uppercase tracking-widest font-bold text-center hover:bg-[var(--color-ink)] hover:text-white transition-colors"
                        >
                          Message
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === 'messages' && (
            <motion.div 
              key="messages"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 border border-ink flex flex-col bg-[var(--color-surface)] overflow-hidden min-h-[500px] h-[60vh]"
            >
              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-4 bg-[var(--color-surface)]/50 relative">
                {messages.length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center text-center opacity-50 pointer-events-none p-4">
                    <p className="text-xs uppercase tracking-widest font-semibold">Start a conversation with Artisan</p>
                  </div>
                ) : (
                  messages.map((msg: any) => {
                    const isMe = msg.senderId === user.uid;
                    const date = msg.createdAt ? msg.createdAt.toDate() : new Date();
                    return (
                      <div key={msg.id} className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
                        <div className="flex items-center gap-2 mb-1 px-1">
                          <span className="text-[8px] uppercase tracking-widest font-bold opacity-50">
                            {isMe ? 'You' : 'Artisan'}
                          </span>
                          <span className="text-[8px] uppercase tracking-widest opacity-30 font-semibold">
                            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {date.toLocaleDateString()}
                          </span>
                        </div>
                        <div className={`px-4 py-3 text-sm font-light leading-relaxed whitespace-pre-wrap ${isMe ? 'bg-[var(--color-ink)] text-[var(--color-bg)]' : 'bg-black/5 border border-ink/10'}`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-ink bg-[var(--color-surface)]">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message to Artisan..."
                    className="flex-1 bg-transparent border border-ink px-4 py-3 text-sm focus:outline-none focus:bg-black/5 transition-colors"
                  />
                  <button type="submit" disabled={!newMessage.trim()} className="bg-[var(--color-ink)] text-white p-3 flex items-center justify-center hover:opacity-90 disabled:opacity-50 transition-opacity">
                    <Send size={20} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>

      </div>
    </motion.div>
  );
}


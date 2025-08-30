import { create } from 'zustand';
import toast from 'react-hot-toast';
import { axiosInstance } from '../lib/axios.js';
import { useAuthStore } from './useAuthStore.js';


export const useChatStore = create((set, get) => ({
    messages: [],
    users: [],
    selectedUser: null,
    isUsersLoading: false,
    isMessagesLoading: false,

    getUsers: async () => {
        set({ isUsersLoading: true });
        try {
            const res = await axiosInstance.get('/messages/users');
            set({ users: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message);
        } finally {
            set({ isUsersLoading: false })
        }
    },

    getMessages: async (userId) => {
        set({ isMessagesLoading: true });
        try { // you get the ${userId} value from selectedUser in ChatContainer.jsx
            const res = await axiosInstance.get(`/messages/${userId}`);
            set({ messages: res.data })
        } catch (error) {
            toast.error(error.response?.data?.message);
        } finally {
            set({ isMessagesLoading: false })
        }
    },
    sendMessage: async (formData) => {// messageData is an object containing text and image properties
        const { selectedUser, messages } = get();
        try {
            const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });

            set({ messages: [...messages, res.data] });
        } catch (error) {
            toast.error(error.response?.data?.message);
        }
    },

    subscribeToMessages: () => {
        const { selectedUser } = get();
        if (!selectedUser) return;

        const socket = useAuthStore.getState().socket;

        // todo: optimize this one late`r
        socket.on('newMessage', (newMessage) => {
            // if (newMessage.senderId !== selectedUser._id) return; // if the newMessage's senderId is not equal to the currently selectedUser's id then ignore that message

            const myId = useAuthStore.getState().authUser._id;

            const isMessageInThisChat =
                (newMessage.senderId === myId && newMessage.receiverId === selectedUser._id) ||
                (newMessage.senderId === selectedUser._id && newMessage.receiverId === myId);
            if (!isMessageInThisChat) return;
            set({ messages: [...get().messages, newMessage] });
        })
    },

    //     What it does: Removes the event listener for "newMessage". This is important because: Without it, every time you switch chats (selectedUser changes), you’d keep stacking new "newMessage" listeners on the socket. That would cause duplicate messages to appear (since multiple listeners would fire for the same event). Memory leaks could happen too. By unsubscribing when leaving/unmounting a chat, you keep the socket listeners clean and scoped only to the active chat.
    unsubscribeFromMessages: () => {
        const socket = useAuthStore.getState().socket;
        socket.off('newMessage');
    },

    setSelectedUser: (selectedUser) => {
        set({ selectedUser });
    },
}))


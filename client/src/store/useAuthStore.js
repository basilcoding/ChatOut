import { create } from 'zustand';
import { axiosInstance } from '../lib/axios';
import { toast } from 'react-hot-toast';
import { io } from 'socket.io-client';

const BASE_URL = import.meta.env.MODE === 'development' ? 'http://localhost:5000' : '/';

export const useAuthStore = create((set, get) => ({
    authUser: null,
    isSigningUp: false,
    isLoggingIng: false,
    isUpdatingProfile: false, // for showing loading ...
    isCheckingAuth: true, // for showing loading spinner
    onlineUsers: [],
    socket: null,

    checkAuth: async () => { // this is a function used to modify the states
        try {
            const res = await axiosInstance.get('/auth/check');

            set({ authUser: res.data }); // res.data contains user info
            get().connectSocket();
        } catch (error) {
            console.log('Error in checkAuth:', error);
            set({ authUser: null })
        } finally {
            set({ isCheckingAuth: false });
        }
    },

    signup: async (data) => {
        set({ isSigningUp: true });
        try {
            const res = await axiosInstance.post('/auth/signup', data);
            set({ authUser: res.data }); // res.data contains user info
            toast.success('Signup Successful!');
            get().connectSocket();
            // return true; // return true on success
        } catch (error) {
            toast.error(error.response.data.message);
        } finally {
            set({ isSigningUp: false });
        }
    },

    login: async (data) => {
        set({ isLoggingIng: true });
        try {
            const res = await axiosInstance.post('/auth/login', data);
            set({ authUser: res.data });
            toast.success('Logged in Successfully!');
            get().connectSocket();

        } catch (error) {
            toast.error(error.response.data.message);
        } finally {
            set({ isLoggingIng: false });
        }
    },

    logout: async () => {
        try {
            const res = await axiosInstance.post('/auth/logout');
            set({ authUser: null });
            toast.success('Logged Out Successfully!');
            get().disconnectSocket();
        } catch (error) {
            toast.error(error.response.data.message);

        }
    },

    updateProfile: async (formData) => { // modified params name from data to formData
        set({ isUpdatingProfile: true });
        // try {
        //     const res = await axiosInstance.put('/auth/update-profile', data);
        //     set({ authUser: res.data });
        //     toast.success('Profile updated Successfully!');
        // } catch (error) {
        //     console.log('Error in updateProfile: ', error);
        //     toast.error(error.response.data.message);
        // } finally {
        //     set({ isUpdatingProfile: false })
        // }

        try {
            const res = await axiosInstance.put('/auth/update-profile', formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            set({ authUser: res.data });
            toast.success("Profile updated Successfully!");
        } catch (error) {
            console.log("Error in updateProfile: ", error);
            toast.error(error.response?.data?.message || "Upload failed");
        } finally {
            set({ isUpdatingProfile: false });
        }
    },

    connectSocket: () => {
        const { authUser } = get();
        if (!authUser || get().socket?.connected) return;
        const socket = io(BASE_URL, { // this 'socket' instance is stored in the zustand 'socket' state
            query: {
                userId: authUser._id // sending userId to the server when connecting
            }
        });
        socket.connect()

        set({ socket: socket })

        socket.on('getOnlineUsers', (userIds) => {
            set({ onlineUsers: userIds })
        })
    },

    disconnectSocket: () => {
        if (get().socket?.connected) get().socket.disconnect(); // only disconnect if the user is connected
    },
}));
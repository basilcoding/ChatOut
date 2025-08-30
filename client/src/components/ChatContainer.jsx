import { useChatStore } from '../store/useChatStore';
import { useEffect, useRef } from 'react';
import ChatHeader from './ChatHeader';
import MessageInput from './MessageInput';
import MessageSkeleton from './skeletons/MessageSkeleton';
import { useAuthStore } from '../store/useAuthStore';
import { formatMessageTime } from '../lib/utils';

const ChatContainer = () => {
    const { messages, getMessages, isMessagesLoading, selectedUser,
        subscribeToMessages, unsubscribeFromMessages
    } = useChatStore();
    const { authUser } = useAuthStore();
    const messageEndRef = useRef(null);

    useEffect(() => {
        // we want to get the messages between us and the selectedUser
        if (selectedUser?._id) {
            getMessages(selectedUser._id); // the value of selectedUser comes from Sidebar.jsx (if we select a user in Sidebar.jsx then that users id will be stored in zustand's selectedUser state)
        }

        subscribeToMessages();
        return () => unsubscribeFromMessages(); // If you return a function from useEffect, React treats that as a cleanup function. React will automatically run that function: 1.Before the effect re-runs (when a dependency changes). 2.When the component unmounts.
    }, [selectedUser?._id, getMessages])

    useEffect(() => {
        if (messageEndRef.current && messages) {
            messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages])

    if (isMessagesLoading) { // if isMessagesLoading is true return only the skeleton code and dont return actual ChatContainer which returned below
        return (
            <div className='flex-1 flex flex-col overflow-auto'>
                <ChatHeader />
                <MessageSkeleton />  {/*shows just empty chat boxes while the actual messages are loading */}
                <MessageInput />
            </div>
        )
    }



    return (
        <div className='flex-1 flex flex-col overflow-auto'>
            <ChatHeader />

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                    <div
                        key={message._id}
                        className={`chat ${message.senderId === authUser._id ? 'chat-end' : 'chat-start'}`} // if the sender of the message is the loggedIn/authenticated user then align the message to the right else align to the left  

                    >
                        <div className='chat-image avatar'>
                            <div className="size-10 rounded-full border">
                                <img
                                    src={message.senderId === authUser._id ? authUser.profilePic || '/avatar.png' // senderId instead of sender._id because we send the response back as senderId from the backend
                                        : selectedUser?.profilePic || '/avatar.png'}
                                    alt="profile pic"
                                />
                            </div>
                        </div>

                        {/* showing time */}
                        <div className="chat-header mb-1">
                            <time className='text-xs opacity-50 ml-1'>
                                {formatMessageTime(message.createdAt)}
                            </time>
                        </div>

                        <div className="chat-bubble flex flex-col">
                            {message.image && (
                                <img
                                    src={message.image}
                                    alt="image content"
                                    className="max-w-xs rounded-lg"
                                    onLoad={() => {
                                        if (messageEndRef.current) messageEndRef.current.scrollIntoView({ behavior: "smooth" })
                                    }}
                                />
                            )}
                            {message.text && <p>{message.text}</p>}
                        </div>
                    </div>
                ))}
                <div ref={messageEndRef} />
            </div>

            <MessageInput />
        </div>
    )
}

export default ChatContainer

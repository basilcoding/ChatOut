import React, { useRef, useState } from 'react';
import { X, Image, Send } from 'lucide-react';
import { useChatStore } from '../store/useChatStore.js';

const MessageInput = () => {
    const [text, setText] = useState("");
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);
    const [file, setFile] = useState(null); // keep the actual file for sending
    const { sendMessage } = useChatStore();

    const toBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result); // base64 string
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const handleImageChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile.type.startsWith('image/')) {
            toast.error('Please select an Image File!');
            return;
        }
        const base64Preview = await toBase64(selectedFile);
        setImagePreview(base64Preview);
        // ✅ store the actual file so we can send it later
        setFile(selectedFile);
        // we will send the actual file to the backend in handleSendMessage function
    }

    const removeImage = () => {
        setImagePreview(null);
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!text.trim() && !imagePreview) return;

        try {
            const formData = new FormData();
            formData.append('text', text);
            if (file) {
                formData.append('image', file);
                // formData.append('base64Url', imagePreview);
            }


            

            // Clear the form
            setText("");
            setImagePreview(null);
            setFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
            await sendMessage(formData);

        } catch (error) {
            console.error(error);
            toast.error("Failed to send message");
        }
    }

    return (
        <div className='p-4 w-full'>
            {imagePreview && (
                <div className="mb-3 flex items-center gap-2">
                    <div className="relative">
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-20 h-20 object-cover rounded-lg border border-zinc-700"
                        />
                        <button
                            onClick={removeImage}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-base-300
                                flex items-center justify-center"
                            type="button"
                        >
                            <X className="size-3" />
                        </button>
                    </div>
                </div>
            )}

            <form onSubmit={handleSendMessage} className='flex items-center gap-2'>
                <div className='flex-1 flex gap-2'>
                    <input
                        type="text"
                        className='w-full input input-bordered rounded-lg input-sm sm:input-md'
                        placeholder='Type your message here...'
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />

                    <input
                        type="file"
                        accept='image/*'
                        className='hidden'
                        ref={fileInputRef}
                        onChange={handleImageChange}
                    />

                    {/* After rendering, React assigns the DOM element (<input>) to fileInputRef.current. When you click the button, it calls .click() on the hidden <input> element. That opens the native file picker dialog. When a file is chosen, the input’s onChange={handleImageChange} fires. */}
                    <button
                        type="button"
                        className={`hidden sm:flex btn btn-circle
                     ${imagePreview ? "text-emerald-500" : "text-zinc-400"}`}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Image size={20} />
                    </button>
                </div>
                <button
                    type="submit"
                    className="btn btn-sm btn-circle"
                    disabled={!text.trim() && !imagePreview}
                >
                    <Send size={22} />
                </button>
            </form >
        </div >
    )
}

export default MessageInput;

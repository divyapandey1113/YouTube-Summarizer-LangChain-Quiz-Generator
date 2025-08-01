import React, { useEffect, useState } from 'react';
import { useSearchParams } from "react-router-dom";
import API_KEY from '../constant/youtube';
import axios from "axios";
import Avatar from "react-avatar";
import { AiOutlineLike, AiOutlineDislike } from "react-icons/ai";
import { PiShareFatLight } from "react-icons/pi";
import { GoDownload } from "react-icons/go";
import { BsThreeDotsVertical } from "react-icons/bs";
import { LuSendHorizonal } from "react-icons/lu";
import LiveChat from './LiveChat';
import { useDispatch } from "react-redux";
import { setMessage } from "../utils/chatSlice";
import TranscriptBox from "./Transcriptbox.js";

const Watch = () => {
  const [input, setInput] = useState("");
  const [singleVideo, setSingleVideo] = useState(null);
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get('v');
  const dispatch = useDispatch();

  const getSingleVideo = async () => {
    try {
      const res = await axios.get(`https://youtube.googleapis.com/youtube/v3/videos?part=snippet%2CcontentDetails%2Cstatistics&id=${videoId}&key=${API_KEY}`);
      setSingleVideo(res?.data?.items[0]);
    } catch (error) {
      console.log(error);
    }
  };

  const sendMessage = () => {
    dispatch(setMessage({ name: "Patel", message: input }));
    setInput("");
  };

  useEffect(() => {
    getSingleVideo();
  }, []);

  return (
    <div className="flex w-full mt-2 px-4 gap-6">
      
      {/* LEFT: Video and Chat */}
      <div className="w-[70%]">
        <iframe
          width="100%"
          height="500"
          src={`https://www.youtube.com/embed/${videoId}?&autoplay=0`}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />

        <h1 className='font-bold mt-2 text-lg'>{singleVideo?.snippet?.title}</h1>

        {/* Channel Info & Actions */}
        <div className='flex items-center justify-between mt-2'>
          <div className='flex items-center gap-3'>
            <Avatar src="https://play-lh.googleusercontent.com/C9CAt9tZr8SSi4zKCxhQc9v4I6AOTqRmnLchsu1wVDQL0gsQ3fmbCVgQmOVM1zPru8UH=w240-h480-rw" size={35} round={true} />
            <h1 className='font-bold'>{singleVideo?.snippet?.channelTitle}</h1>
            <button className='ml-4 px-4 py-1 font-medium bg-black text-white rounded-full'>Subscribe</button>
          </div>

          <div className='flex items-center gap-4'>
            <div className='flex items-center cursor-pointer bg-gray-200 px-4 py-2 rounded-full'>
              <AiOutlineLike size="20px" className='mr-2' />
              <AiOutlineDislike size="20px" />
            </div>
            <div className='flex items-center cursor-pointer bg-gray-200 px-4 py-2 rounded-full'>
              <PiShareFatLight size="20px" className='mr-2' />
              <span>Share</span>
            </div>
            <div className='flex items-center cursor-pointer bg-gray-200 px-4 py-2 rounded-full'>
              <GoDownload />
              <span className='ml-2'>Download</span>
            </div>
          </div>
        </div>

        {/* Chat Section */}
        <div className='border border-gray-300 mt-4 rounded-lg p-4'>
          <div className='flex justify-between items-center mb-2'>
            <h1 className="font-semibold">Top Chat</h1>
            <BsThreeDotsVertical />
          </div>

          <div className='overflow-y-auto h-[28rem] flex flex-col-reverse'>
            <LiveChat />
          </div>

          <div className='flex items-center justify-between border-t mt-2 pt-2'>
            <div className='flex items-center w-[90%] gap-2'>
              <Avatar src="https://play-lh.googleusercontent.com/C9CAt9tZr8SSi4zKCxhQc9v4I6AOTqRmnLchsu1wVDQL0gsQ3fmbCVgQmOVM1zPru8UH=w240-h480-rw" size={35} round={true} />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className='border-b border-gray-300 outline-none flex-grow'
                type="text"
                placeholder='Send message...'
              />
              <div className='bg-gray-200 cursor-pointer p-2 rounded-full'>
                <LuSendHorizonal onClick={sendMessage} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: AI Transcript Box */}
      <div className='w-[30%]'>
        <TranscriptBox videoId={videoId} />
      </div>
    </div>
  );
};

export default Watch;

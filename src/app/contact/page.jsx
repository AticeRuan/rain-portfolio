'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { useState, useRef } from 'react'
import { brush } from '@/app/fonts'
import Drawing from '@/components/gouache/drawing'
const Contact = () => {
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const text = 'Say Hello!'
  const form = useRef()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(false)
    setSuccess(false)
  }

  return (
    <motion.div
      className="contact-page h-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.8, duration: 0.65 }}
    >
      <div className="contact-layout min-h-[calc(100vh-6rem)] flex flex-col lg:flex-row px-4 sm:px-8 md:px-12 lg:px-20 xl:px-48 pt-2 md:pt-15">
        {/* text container */}
        <div className="contact-greeting min-h-1/2 my-20 lg:my-0 lg:w-1/2 flex flex-col gap-8 items-center justify-center text-7xl md:text-8xl font-semibold">
          <Drawing name="sheep" className="hello-sheep" />
          <motion.div>
            {text.split('').map((letter, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: index * 0.1,
                }}
                className={brush.className}
              >
                {letter}
              </motion.span>
            ))}
          </motion.div>
        </div>
        {/* form container */}
        <div className="contact-letter relative lg:w-1/2 mt-8 lg:mt-[14vh]">
          <Drawing name="letter-kiwi" className="letter-kiwi" />
          <div className="letter-roll" aria-hidden="true" />
          <div className="contact-paper gouache-paper relative flex items-center justify-center">
            <form
              ref={form}
              className="contact-form text-lg md:text-lg flex flex-col gap-20 justify-center px-4 py-20 md:p-24 z-50 w-10/12"
              action="https://formsubmit.co/rainryy@gmail.com"
              method="POST"
            >
              <span>Dear Rain,</span>
              <textarea
                rows={6}
                className="bg-transparent border-b-2 border-b-[#17352e] outline-none resize-none"
                value={message}
                name="message"
                onChange={(e) => setMessage(e.target.value)}
              />
              <span>My email address is:</span>
              <input
                value={email}
                type="text"
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent border-b-2 border-b-[#17352e] outline-none z-50 mt-[-4rem]"
                name="email"
              />
              <span>Regards</span>
              <button
                type="submit"
                className="gouache-button gouache-red font-semibold"
              >
                Send
              </button>
              {success && (
                <span className="text-[#2f7450] font-semibold">
                  Your message has been sent successfully!
                </span>
              )}
              {error && (
                <span className="text-[#cf3027] font-semibold">
                  Something went wrong!
                </span>
              )}
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default Contact

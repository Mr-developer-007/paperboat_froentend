"use client"
import { AdminUrl } from '@/app/admin/compo/admin-utils'
import axios from 'axios'
import React, { useState } from 'react'
import { toast } from 'react-toastify'

const GenrateQnaButton = () => {
 const [loading,setLoading]= useState(false)
const handelGentrateQ= async()=>{
try {
    setLoading(true)
    const response = await axios.post(`${AdminUrl}/contact/create/question`,{language:"Hindi" })
    const data = await response.data;
    if(data.success){
        toast.success(data.message)
    }else{
                toast.error(data.message)

    }
    
} catch (error) {
   toast.error(error?.response?.data?.message) 
}finally{
    setLoading(false)
}
}

  return (
<button
  disabled={loading}
  onClick={handelGentrateQ}
  className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white px-6 py-3 font-semibold rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
>
  {loading ? (
    <>
      <i className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
      Generating Questions...
    </>
  ) : (
    <>
      <i className="fa-solid fa-wand-magic-sparkles" />
      Generate 20 Questions
    </>
  )}</button>
  )
}

export default GenrateQnaButton

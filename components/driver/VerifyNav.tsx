"use client"
import { X } from "lucide-react"
import Link from "next/link"

const VerifyNav = () => {
  return (
    <nav className="flex flex-col ">
      {/* Top Row - Close Button */}
      <div className="flex justify-end p-4 border-b">
        <Link 
          href="/driver" 
          className="text-gray-600 hover:text-gray-900 transition-colors"
          aria-label="Close"
        >
          <X size={24} />
        </Link>
      </div>

      {/* Bottom Row - Close + Help */}
      <div className="flex justify-between items-center p-4">
        <Link 
          href="/driver" 
          className="text-gray-600 hover:text-gray-900 transition-colors"
          aria-label="Close"
        >
          <X size={24} />
        </Link>

        <Link 
          href="/help" 
          className="text-blue-600 hover:text-blue-800 transition-colors font-medium"
        >
          Help
        </Link>
      </div>
    </nav>
  )
}

export default VerifyNav
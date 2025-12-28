'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'

export function withDriverAuth<P extends object>(WrappedComponent: React.ComponentType<P>) {
 
  return function DriverAuthWrapper(props: P) {
    const router = useRouter()
    const [isValid, setIsValid] = useState(false)
    const [driverData, setDriverData] = useState<any>(null)

    useEffect(() => {
      const verifyAndFetchDriver = async () => {
        try {
          // Step 1: Verify session and get driver ID
          const verifyRes = await axios.get('/api/driver/verify', {
            withCredentials: true,
            headers: { 'Cache-Control': 'no-cache' }
          })
         
          const {  driver } = verifyRes.data
          
          if ( !driver?.id) {
            throw new Error('Driver verification failed')
          }

          const driverId = driver.id

          // Step 2: Fetch full driver details using ID
          const fullDriverRes = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getDriverById/${driverId}`, {
            withCredentials: true
          })

          const fullDriver = fullDriverRes.data?.driver

          if (!fullDriver || fullDriver.status !== 'active') {
            throw new Error('Driver not found or inactive')
          }

          // Step 3: Save to state and proceed
          setDriverData(fullDriver)
          setIsValid(true)

        } catch (error) {
          console.error('Driver authentication error:', error)
          router.push('/driver') // Redirect to login or landing page
        }
      }

      verifyAndFetchDriver()
    }, [router])


    // Driver is valid — pass full data to wrapped component
    return <WrappedComponent {...props} driverData={driverData} />
  }
}

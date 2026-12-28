import { NextResponse } from 'next/server'

export const refuse = (errors, status = 422) => NextResponse.json({ success: false, message: errors.join('. '), errors }, { status })
export async function answer(work) {
  try {
    return await work()
  } catch (error) {
    console.error('Portfolio:', error)
    return NextResponse.json({ success: false, message: 'Something went wrong here; nothing was changed' }, { status: 500 })
  }
}

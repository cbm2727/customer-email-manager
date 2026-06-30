import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Email from '@/models/Email'

export async function GET(request: NextRequest) {
  try {
    await connectDB()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const query: Record<string, unknown> = {}
    if (status && status !== 'all') query.status = status
    if (search) {
      query.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
      ]
    }

    const emails = await Email.find(query).sort({ createdAt: -1 })
    return NextResponse.json({ success: true, data: emails })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, error: '获取邮件失败' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const body = await request.json()
    const email = await Email.create(body)
    return NextResponse.json({ success: true, data: email }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, error: '创建邮件失败' }, { status: 500 })
  }
}

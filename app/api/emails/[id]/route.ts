import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Email from '@/models/Email'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const email = await Email.findById(id)
    if (!email) return NextResponse.json({ success: false, error: '邮件不存在' }, { status: 404 })
    return NextResponse.json({ success: true, data: email })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, error: '获取邮件失败' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const body = await request.json()
    const email = await Email.findByIdAndUpdate(id, body, { new: true, runValidators: true })
    if (!email) return NextResponse.json({ success: false, error: '邮件不存在' }, { status: 404 })
    return NextResponse.json({ success: true, data: email })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, error: '更新邮件失败' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const email = await Email.findByIdAndDelete(id)
    if (!email) return NextResponse.json({ success: false, error: '邮件不存在' }, { status: 404 })
    return NextResponse.json({ success: true, message: '邮件已删除' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ success: false, error: '删除邮件失败' }, { status: 500 })
  }
}

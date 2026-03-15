
import { writeFile, mkdir } from 'fs/promises'
import { NextRequest, NextResponse } from 'next/server'
import { join } from 'path'

export async function POST(request: NextRequest) {
  const data = await request.formData()
  const file: File | null = data.get('file') as unknown as File

  if (!file) {
    return NextResponse.json({ success: false, message: 'No file provided.' }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  // Use a timestamp and a random string to create a unique filename
  const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${file.name.replace(/\s/g, '_')}`
  const uploadDir = join(process.cwd(), 'public/uploads');
  const path = join(uploadDir, filename)
  
  try {
    // Ensure the upload directory exists
    await mkdir(uploadDir, { recursive: true });
    
    await writeFile(path, buffer)
    console.log(`File uploaded to ${path}`)
    const publicPath = `/uploads/${filename}`
    return NextResponse.json({ success: true, path: publicPath })
  } catch (error) {
    console.error("Error writing file:", error)
    return NextResponse.json({ success: false, message: 'Error saving file.' }, { status: 500 })
  }
}

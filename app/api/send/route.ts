import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { to, subject, htmlContent } = body;

    if (!to || !subject || !htmlContent) {
      return NextResponse.json({ error: { message: '缺少必要参数' } }, { status: 400 });
    }

    // 修复图3的错误：确保 from 格式正确
    // 如果没有验证域名，必须严格使用 'onboarding@resend.dev'
    const { data, error } = await resend.emails.send({
      from: 'mail@sendmail.goingcloud.cc', 
      to: [to],
      subject: subject,
      html: htmlContent,
    });

    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    return NextResponse.json({ data });
  } catch (error: any) {
    return NextResponse.json({ error: { message: error.message || '服务器错误' } }, { status: 500 });
  }
}
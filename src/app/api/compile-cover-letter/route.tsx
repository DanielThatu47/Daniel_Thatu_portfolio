import { type NextRequest, NextResponse } from "next/server"

interface CoverLetterData {
  jobTitle: string
  companyName: string
  companyAddress: string
  recipientName: string
  recipientTitle: string
  yourName: string
  yourEmail: string
  yourPhone: string
  yourAddress: string
  letterBody: string
}

function replacePlaceholders(text: string, data: CoverLetterData): string {
  return text
    .replace(/{jobTitle}/g, data.jobTitle)
    .replace(/{companyName}/g, data.companyName)
    .replace(/{recipientName}/g, data.recipientName)
    .replace(/{recipientTitle}/g, data.recipientTitle)
    .replace(/{yourName}/g, data.yourName)
}

function generateHTMLContent(data: CoverLetterData): string {
  const letterBody = replacePlaceholders(data.letterBody, data)
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Cover Letter</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Calibri', 'Arial', sans-serif;
          line-height: 1.5;
          color: #333;
          background: white;
          padding: 40px;
        }
        
        .letter-container {
          max-width: 8.5in;
          height: 11in;
          margin: 0 auto;
          padding: 1in;
          background: white;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        
        .sender-address {
          margin-bottom: 30px;
          font-size: 11pt;
          color: #555;
        }
        
        .date {
          margin-bottom: 30px;
          font-size: 11pt;
        }
        
        .recipient-address {
          margin-bottom: 30px;
          font-size: 11pt;
          line-height: 1.6;
        }
        
        .salutation {
          margin-bottom: 20px;
          font-size: 11pt;
        }
        
        .letter-body {
          font-size: 11pt;
          line-height: 1.6;
          margin-bottom: 30px;
          text-align: justify;
        }
        
        .letter-body p {
          margin-bottom: 15px;
          text-indent: 0.5in;
        }
        
        .letter-body p:first-child {
          text-indent: 0.5in;
        }
        
        .closing {
          font-size: 11pt;
          margin-bottom: 50px;
        }
        
        .signature {
          font-size: 11pt;
          line-height: 2;
        }
        
        .signature-name {
          font-weight: bold;
        }
        
        .signature-details {
          font-size: 10pt;
          color: #666;
          margin-top: 5px;
        }
        
        @media print {
          body {
            padding: 0;
          }
          .letter-container {
            box-shadow: none;
            max-width: 100%;
            height: 100%;
          }
        }
      </style>
    </head>
    <body>
      <div class="letter-container">
        <div class="sender-address">
          ${data.yourName}<br>
          ${data.yourEmail}<br>
          ${data.yourPhone}<br>
          ${data.yourAddress}
        </div>
        
        <div class="date">${today}</div>
        
        <div class="recipient-address">
          ${data.recipientName}<br>
          ${data.recipientTitle}<br>
          ${data.companyName}<br>
          ${data.companyAddress}
        </div>
        
        <div class="salutation">Dear ${data.recipientName},</div>
        
        <div class="letter-body">
          ${letterBody
            .split("\n\n")
            .map((para) => `<p>${para.trim()}</p>`)
            .join("")}
        </div>
        
        <div class="closing">Sincerely,</div>
        
        <div class="signature">
          <div style="height: 40px;"></div>
          <div class="signature-name">${data.yourName}</div>
          <div class="signature-details">
            ${data.yourEmail} | ${data.yourPhone}
          </div>
        </div>
      </div>
      
      <script>
        // Auto-print or auto-download on load
        window.onload = function() {
          // Optionally auto-trigger print dialog
          // window.print();
        }
      </script>
    </body>
    </html>
  `
}

export async function POST(request: NextRequest) {
  try {
    const body: CoverLetterData = await request.json()

    // Validate required fields
    if (!body.jobTitle?.trim() || !body.companyName?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Job Title and Company Name are required",
        },
        { status: 400 },
      )
    }

    // Generate HTML content
    const htmlContent = generateHTMLContent(body)

    // Encode HTML to create a data URL
    const encodedHTML = Buffer.from(htmlContent).toString("base64")
    const dataUrl = `data:text/html;base64,${encodedHTML}`

    return NextResponse.json({
      success: true,
      pdfUrl: dataUrl,
      message: "Cover letter generated successfully",
    })
  } catch (error) {
    console.error("Compilation error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate cover letter: " + (error instanceof Error ? error.message : "Unknown error"),
      },
      { status: 500 },
    )
  }
}

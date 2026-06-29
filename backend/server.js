const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const multer = require("multer");
const pdf = require("html-pdf-node");
//const { Client, LocalAuth } = require("whatsapp-web.js");
//x`const qrcode = require("qrcode-terminal");

const app = express();

let employees = [];

/*const whatsappClient = new Client({
  authStrategy: new LocalAuth(),

  puppeteer: {
    headless: true,

    executablePath:
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  },
});*/

/*whatsappClient.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });

  console.log("Scan QR Code");
});

whatsappClient.on("ready", async () => {
  console.log("WhatsApp Ready!");

  const chats = await whatsappClient.getChats();

  chats.forEach((chat) => {
    if (chat.isGroup) {
      console.log(chat.name, chat.id._serialized);
    }
  });
});*/

// whatsappClient.initialize();

const upload = multer({
  storage: multer.memoryStorage(),
});

app.use(cors());
app.use(express.json());

app.get("/employees", (req, res) => {
  res.json(employees);
});

app.post("/add-employee", (req, res) => {
  employees.push(req.body);

  res.json({
    success: true,
  });
});

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "kokilakumavat486@gmail.com",
    pass: "aegz eevl cgpz iylq",
  },
});

app.post("/send-email", upload.single("pdf"), async (req, res) => {
  console.log("BODY =", req.body);
  console.log("TYPE =", req.body.type);
  console.log("CERTIFICATE HTML =", req.body.certificateHtml);

  const {
    name,
    email,
    position,
    offerLetterHtml,
    certificateText,
    certificateHtml,
    performanceRating,
    type,
    penaltySummary,
    penaltyCalculation,
    penaltyTable,
    announcementMessage,
    message,
  } = req.body;

  try {
    let subject = "";
    let text = "";

    // OFFER LETTER

    if (req.body.type === "offer") {
      const htmlTemplate = offerLetterHtml;

      // ========================
      // GENERATE PDF
      // ========================

      const file = {
        content: htmlTemplate,
      };

      const options = {
        format: "A4",
      };

      const pdfBuffer = await pdf.generatePdf(file, options);

      // ========================
      // SEND EMAIL
      // ========================

      await transporter.sendMail({
        from: "kokilakumavat486@gmail.com",

        to: req.body.email,

        subject: "Offer Letter - " + req.body.position,

        html: htmlTemplate,

        attachments: [
          {
            filename: "Offer-Letter.pdf",
            content: pdfBuffer,
          },
        ],
      });

      return res.json({
        success: true,
      });
    }

    // EXPERIENCE CERTIFICATE
    else if (type === "experience") {
      subject = "Experience Certificate - " + name;

      text =
        certificateHtml ||
        `
    <h2>Experience Certificate</h2>
    <p>Certificate generated successfully.</p>
  `;
    }

    // PENALTY SUMMARY
    else if (penaltySummary) {
      subject = "Penalty Summary - " + name;

      const formattedPenaltySummary = penaltySummary
        .replace(/\n\n/g, "<br><br>")
        .replace(/\n/g, "<br>");

      text = `
    <h3>Penalty Calculation</h3>

    <p>${penaltyCalculation}</p>

    <hr>

    <div style="
      background:#f8fafc;
      padding:15px;
      border-radius:10px;
      border-left:5px solid #3b82f6;
      line-height:1.8;
    ">
      ${formattedPenaltySummary}
    </div>
  `;
    }

    // ANNOUNCEMENT
    else if (type === "announcement") {
      subject = "Company Announcement";

      text = message;
    }

    // HR REPORT EMAIL
    else if (type === "hr-report") {
      subject = "HR Report";

      text = message;
    }

    await transporter.sendMail({
      from: "kokilakumavat486@gmail.com",

      to: email,

      subject: subject,

      html: `
<div style="
background:#f4f4f4;
padding:40px;
font-family:Arial;
">

  <div style="
    max-width:800px;
    margin:auto;
    background:white;
    border-radius:12px;
    overflow:hidden;
    box-shadow:0 5px 20px rgba(0,0,0,0.1);
  ">

    <div style="
      background:#111827;
      color:white;
      padding:25px;
      text-align:center;
    ">

      <h1 style="margin:0">
        ${subject}
      </h1>

    </div>

    <div style="
padding:40px;
color:#111;
line-height:1.8;
font-size:15px;
">

  ${text}

</div>

  </div>

</div>
`,

      attachments: req.file
        ? [
            {
              filename: req.file.originalname,

              content: req.file.buffer,
            },
          ]
        : [],
    });

    // ========================
    // WHATSAPP MESSAGE SEND
    // ========================

    // TEMPORARILY DISABLED

    /*
if (type !== "hr-report") {

  const groupId = "120363426672767953@g.us";

  await whatsappClient.sendMessage(
    groupId,
    `

${subject}

${text}

`
  );

}
*/

    res.json({
      success: true,
    });
  } catch (error) {
    console.log(error);

    res.json({
      success: false,
      error: error.message,
    });
  }
});

// ========================
// SEND WHATSAPP API
// ========================

app.post("/send-whatsapp", async (req, res) => {
  res.json({
    success: false,
    error: "WhatsApp service disabled",
  });
});

app.post("/ai-summary", async (req, res) => {
  try {
    const { prompt, performanceRating, certificateType, type } = req.body;

    let result = "";

    // =========================
    // PENALTY REPORT
    // =========================

    if (
      prompt.toLowerCase().includes("penalty") ||
      prompt.toLowerCase().includes("deduction") ||
      prompt.toLowerCase().includes("late arrivals")
    ) {
      result = `
EMPLOYEE PENALTY SUMMARY

The employee has incurred salary deductions due to attendance policy violations.

The deductions include absent days, half days, late arrivals, and additional penalty charges as per company HR policy.

Employees are advised to maintain regular attendance and follow company guidelines to avoid future deductions.

HR Department
Supernal Ventures Private Limited
`;
    }

    // =========================
    // ANNOUNCEMENT
    // =========================
    else if (
      prompt.toLowerCase().includes("announcement") ||
      prompt.toLowerCase().includes("holiday") ||
      prompt.toLowerCase().includes("notice")
    ) {
      result = `
ANNOUNCEMENT

Dear Employees,

This is to inform all employees that ${prompt.toLowerCase()}.

We request everyone to take note of this update and plan work accordingly.

For any clarification, please contact the HR department.

Regards,
HR Department
Supernal Ventures Private Limited
`;
    }

    // =========================
    // EXPERIENCE CERTIFICATE
    // =========================
    else if (certificateHtml) {
      result = `
<div style="padding:40px;font-family:Times New Roman;line-height:1.8">

<h2 style="text-align:center;">
EXPERIENCE CERTIFICATE
</h2>

<p><b>TO WHOMSOEVER IT MAY CONCERN</b></p>

<p>
This is to certify that the employee worked with
<b>Supernal Ventures Private Limited</b>
during the specified tenure.
</p>

<p>
During the employment period, the employee demonstrated professionalism,
dedication and ${performanceRating} performance in assigned responsibilities.
</p>

<p>
We appreciate the contributions made to the organization and wish them success in future endeavors.
</p>

<br><br>

<p>
HR Department<br>
Supernal Ventures Private Limited
</p>

</div>
`;
    }

    // =========================
    // INTERNSHIP COMPLETION CERTIFICATE
    // =========================
    else if (certificateType === "Internship Completion Certificate") {
      result = `
<div style="padding:40px;font-family:Times New Roman;line-height:1.8">

<h2 style="text-align:center;">
EXPERIENCE CERTIFICATE
</h2>

<p><b>TO WHOMSOEVER IT MAY CONCERN</b></p>

<p>
This is to certify that
<b>${employeeName}</b>
worked with
<b>Supernal Ventures Private Limited</b>
as
<b>${designation}</b>
from
<b>${joiningDate}</b>
to
<b>${endDate}</b>.
</p>

<p>
During the employment period, the employee demonstrated professionalism,
dedication and ${performanceRating} performance in assigned responsibilities.
</p>

<p>
We appreciate the contributions made to the organization and wish them success in future endeavors.
</p>

<br><br>

<p>
HR Department<br>
Supernal Ventures Private Limited
</p>

</div>
`;
    }

    // =========================
    // ATTRITION REPORT
    // =========================
    else if (type === "attrition") {
      result = `
ATTRITION ANALYSIS REPORT

The current annual attrition rate is approximately 18%, which is slightly above the industry benchmark.

The highest employee turnover has been observed in Sales and Customer Support departments due to workload pressure and limited career growth opportunities.

Exit interview analysis indicates the top reasons for resignation include compensation concerns, work-life imbalance, and lack of recognition.

Employees with low engagement scores and repeated absenteeism are currently identified as high flight-risk employees.

Recommended actions include:
• Quarterly salary benchmarking
• Better recognition programs
• Internal promotion opportunities
• Manager training initiatives
• Flexible work arrangements

HR Analytics Department
Supernal Ventures Private Limited
`;
    }

    // =========================
    // HIRING REPORT
    // =========================
    else if (type === "hiring") {
      result = `
HIRING PIPELINE REPORT

Currently there are 14 open positions across Engineering and Sales departments.

The average hiring time is 32 days from screening to offer acceptance.

Top sourcing channels:
• LinkedIn — 42%
• Employee Referrals — 28%
• Job Portals — 30%

The current offer acceptance rate stands at 74%.

Hiring delays are mainly observed during technical interview scheduling.

Recommended improvements:
• Faster interview coordination
• Stronger employer branding
• Increased referral incentives

Talent Acquisition Team
Supernal Ventures Private Limited
`;
    }

    // =========================
    // ENGAGEMENT REPORT
    // =========================
    else if (type === "engagement") {
      result = `
EMPLOYEE ENGAGEMENT REPORT

The overall employee engagement score is currently 67/100.

Employees reported strong satisfaction with team collaboration and manager support.

Key concerns identified:
• Workload imbalance
• Limited recognition
• Career growth uncertainty

Departments with highest engagement:
• HR
• Marketing

Departments needing improvement:
• Operations
• Customer Support

Recommended actions:
• Monthly recognition initiatives
• Wellness programs
• Leadership feedback sessions

HR Engagement Team
Supernal Ventures Private Limited
`;
    }

    // =========================
    // COMPLIANCE REPORT
    // =========================
    else if (type === "compliance") {
      result = `
HR COMPLIANCE STATUS REPORT

PF and ESI contributions are currently compliant and updated.

78% employees are regularly updating leave records as per policy requirements.

POSH committee training and awareness sessions have been completed successfully.

Areas needing attention:
• Leave tracking accuracy
• Employee policy acknowledgment
• Exit documentation process

Immediate actions are recommended to maintain full statutory compliance.

HR Compliance Department
Supernal Ventures Private Limited
`;
    }

    // =========================
    // TRAINING REPORT
    // =========================
    else if (type === "training") {
      result = `
TRAINING ROI REPORT

A total of 142 employees completed training programs during Q1.

Total training investment:
₹4.2 Lakhs

Average training completion rate:
91%

Post-training performance improvement:
17%

Top performing programs:
• Advanced Excel
• Power BI Analytics
• Leadership Development

Recommendations:
• Expand technical upskilling
• Introduce monthly workshops
• Track KPI improvement after training

Learning & Development Team
Supernal Ventures Private Limited
`;
    }

    // =========================
    // CUSTOM REPORT
    // =========================
    else if (type === "custom") {
      result = `
CUSTOM HR REPORT

${prompt}

This custom HR report was generated based on the provided business requirement.

The report includes analysis, recommendations, operational insights, and HR improvement opportunities relevant to the requested topic.

HR Strategy Team
Supernal Ventures Private Limited
`;
    }

    // =========================
    // WORK REFERENCE LETTER
    // =========================
    else {
      result = `
WORK REFERENCE LETTER

This letter serves as a professional reference for Mr./Ms. Hetal Upadhyay who worked as a Data Analyst at Supernal Ventures Private Limited.

The employee consistently demonstrated technical skills, professionalism, teamwork, and ${performanceRating?.toLowerCase() || "good"} performance.

We confidently recommend the employee for future career opportunities.

HR Department
Supernal Ventures Private Limited
`;
    }

    res.json({ result });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      result: "AI generation failed.",
    });
  }


app.listen(3000, () => {
  console.log("Server Started on Port 3000");
});

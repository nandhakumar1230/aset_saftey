/** Faculty & Staff list (`/faculty-name-list`), split into Teaching Staff and Non-Teaching (Administration) Staff. */

export type StaffMember = {
  name: string;
  qualification: string;
  designation: string;
  experience: string;
};

export const meta = {
  title: "Faculty & Staff List | ASET College",
  description:
    "Teaching and non-teaching staff of ASET College: name, qualification, designation and years of experience.",
};

export const hero = {
  eyebrow: ["About ASET", "Faculty & Staff"],
  title: ["Faculty &", "Staff List"],
  lede: "Our teaching faculty and non-teaching administration staff at ASET College, with qualifications, designations and experience.",
  primary: { label: "Teaching staff", href: "#teaching-staff" },
  secondary: { label: "Non-teaching staff", href: "#non-teaching-staff" },
};

export const teachingStaff: StaffMember[] = [
  { name: "Dr. NV Suresh", qualification: "B.A., PGDM, MBA, Ph.D", designation: "Professor & Vice Principal", experience: "13 Years" },
  { name: "Dr. Akash R", qualification: "B.Tech, MBA, UGC NET, Ph.D", designation: "Assistant Professor", experience: "5 Years" },
  { name: "Dr. Gajalakshmi Sridhar", qualification: "B.E., MBA, Ph.D", designation: "Assistant Professor", experience: "11 Years" },
  { name: "Dr. Tamilselvan", qualification: "M.Com, M.Phil, MBA, Ph.D.", designation: "Assistant Professor", experience: "25 Years" },
  { name: "Dr. Nishanth M", qualification: "M.Com, M.Phil, Ph.D.", designation: "Assistant Professor", experience: "9 Years" },
  { name: "Dr. Kamalakannan", qualification: "MBA, M.Phil, UGC(NET), Ph.D", designation: "Associate Professor", experience: "16 Years" },
  { name: "Dr. Janaki", qualification: "Ph.D", designation: "Assistant Professor", experience: "7 Years" },
  { name: "Dr. Rubiya Jothi", qualification: "M.A., M.Ed., UGC-NET, Ph.D", designation: "Assistant Professor", experience: "10 Years" },
  { name: "Dr. Chinna Srinivasan", qualification: "MBA, M.Phil, UGC(NET), Ph.D", designation: "Associate Professor", experience: "30 Years" },
  { name: "Dr. Lekshmy Krishnan A", qualification: "B.A., M.A., Ph.D.", designation: "Assistant Professor", experience: "8 Years" },
  { name: "Capt. Anbezhil", qualification: "B.Tech., CPL", designation: "Assistant Professor", experience: "9 Years" },
  { name: "Capt. Sai Prasanth G", qualification: "CPL", designation: "Assistant Professor", experience: "5 Years" },
  { name: "Capt. Gowtham V", qualification: "B.Sc. Aviation, CPL", designation: "Assistant Professor", experience: "2 Years" },
  { name: "Capt. Mohamed Imran", qualification: "B.Sc., CPL", designation: "Assistant Professor", experience: "3 Years" },
  { name: "Er. Manonandhini", qualification: "B.Tech, MBA, (Ph.D)", designation: "Assistant Professor", experience: "5 Years" },
  { name: "Ms. Rajeswari K", qualification: "BCA, MBA, B.Ed. (Ph.D)", designation: "Assistant Professor", experience: "5 Years" },
  { name: "Er. Rajkumar Bharathy", qualification: "M.E., Aeronautical Engineering", designation: "Assistant Professor", experience: "5 Years" },
  { name: "Er. Pandurangan V", qualification: "B.E. Aeronautical Engineering, PG Dip AAM", designation: "Assistant Professor", experience: "8 Years" },
  { name: "Er. Vinodhini", qualification: "M.E., Avionics", designation: "Assistant Professor", experience: "4 Years" },
  { name: "Er. Vimalraj", qualification: "B.E., Aeronautical Engineering", designation: "Assistant Professor", experience: "5 Years" },
  { name: "Er. Sabari Mani", qualification: "B.E., Adv Dip F&ISM, PG F&ISM", designation: "Assistant Professor", experience: "4 Years" },
  { name: "Er. Udhayakumar", qualification: "B.E., MBA", designation: "Assistant Professor", experience: "8 Years" },
  { name: "Er. Arun Singh", qualification: "B.E. Aeronautical Engineering", designation: "Assistant Professor", experience: "15 Years" },
  { name: "Er. Eswaran", qualification: "B.E., PGDip F&ISM", designation: "Assistant Professor", experience: "2 Years" },
  { name: "Er. Manivannan G", qualification: "B.Tech., M.Tech.", designation: "Assistant Professor", experience: "10 Years" },
  { name: "Er. R Kingsten", qualification: "B.E.", designation: "Assistant Professor", experience: "9 Years" },
  { name: "Er. Ajith Kumar", qualification: "B.E.", designation: "Assistant Professor", experience: "6 Years" },
  { name: "Mr. Sivakumar", qualification: "MCA, B.Ed.", designation: "Assistant Professor", experience: "20 Years" },
  { name: "Mrs. Shyni Jasmine", qualification: "B.Tech.", designation: "Assistant Professor", experience: "3 Years" },
  { name: "Mr. Gopinath", qualification: "B.Sc.", designation: "Assistant Professor", experience: "1 Year" },
  { name: "Mr. John Blessyn", qualification: "B.A., M.A., MBA", designation: "Assistant Professor", experience: "2 Years" },
  { name: "Mr. Mahesh A", qualification: "B.Sc., M.Sc., MBA", designation: "Assistant Professor", experience: "9 Years" },
  { name: "Mr. Akash P", qualification: "M.A., B.Ed.", designation: "Assistant Professor", experience: "2 Years" },
  { name: "Mr. Duggirala Aravind", qualification: "B.E., MBA - AAM", designation: "Assistant Professor", experience: "1 Year" },
  { name: "Mr. Gurubalan N", qualification: "BBA, MBA, (Ph.D)", designation: "Assistant Professor", experience: "4 Years" },
  { name: "Mr. Arun Kumar S", qualification: "B.Com., MBA (Marketing & Finance)", designation: "Assistant Professor", experience: "16 Years" },
  { name: "Mr. Adhikesavan", qualification: "B.A., M.A.", designation: "Assistant Professor", experience: "24 Years" },
  { name: "Mr. Earnest Durai", qualification: "B.E., NLP", designation: "Assistant Professor", experience: "9 Years" },
  { name: "Ms. Sruthi Thandavarayan", qualification: "MBA (L&S)", designation: "Assistant Professor", experience: "3 Years" },
  { name: "Mr. Thamizhselvan", qualification: "B.Tech, MBA, UGC - NET", designation: "Assistant Professor", experience: "4 Years" },
  { name: "Ms. Vishali", qualification: "M.Sc. Maths", designation: "Assistant Professor", experience: "4 Years" },
  { name: "Ms. Mohanalakshmi", qualification: "M.A., B.Ed.", designation: "Assistant Professor", experience: "3 Years" },
  { name: "Mr. R. Praveen Kumar", qualification: "M.A. (Tamil), B.Ed.", designation: "Assistant Professor", experience: "3 Years" },
  { name: "Ms. C Mounica", qualification: "M.Pharm., MBA", designation: "Assistant Professor", experience: "2 Years" },
  { name: "Ms. Neethini", qualification: "BBA AAM", designation: "Teaching Assistant", experience: "4 Years" },
  { name: "Mrs. Ebi", qualification: "B.A., M.A.", designation: "Teaching Assistant", experience: "1 Year" },
];

export const nonTeachingStaff: StaffMember[] = [
  { name: "Mr. K. Santhosh Kumar", qualification: "M.Sc., Grad. IOSH", designation: "Principal", experience: "17 Years" },
  { name: "Mr. Sivakumar", qualification: "MCA, B.Ed.", designation: "Placement Officer", experience: "11 Years" },
  { name: "Mr. Dinesh Ashwin", qualification: "MBA", designation: "HR - Admin - I", experience: "3 Years" },
  { name: "Mr. P. Thahir", qualification: "B.Sc., MBA", designation: "Senior Executive - Digital Marketing", experience: "6 Years" },
  { name: "Mr. S. Dinesh", qualification: "BCA, MBA", designation: "Section Officer - Exam Cell", experience: "10 Years" },
  { name: "Ms. Kalaivani R", qualification: "M.Sc. Biochemistry", designation: "Front Office", experience: "2 Years" },
  { name: "Mr. Makesh", qualification: "Diploma", designation: "Executive - Digital Marketing", experience: "2 Years" },
  { name: "Mr. Kishore", qualification: "BBA", designation: "Assistant - Exam Cell", experience: "1 Year" },
  { name: "Mr. Bavithran", qualification: "B.A.", designation: "Vice Principal Secretary", experience: "1 Year" },
  { name: "Ms. Petchiammal", qualification: "M.Sc., Computer Science", designation: "Course Counsellor", experience: "3 Years" },
  { name: "Ms. Divya", qualification: "B.Com", designation: "Course Counsellor", experience: "3 Years" },
  { name: "Ms. Divya T", qualification: "B.Sc.", designation: "Course Counsellor", experience: "1 Year" },
  { name: "Mrs. Saranya A", qualification: "B.Com., MBA", designation: "Admin", experience: "10 Years" },
  { name: "Ms. Subalaksmi R", qualification: "B.Com., M.Com.", designation: "Accountant - I", experience: "3 Years" },
  { name: "Mrs. Rajini K", qualification: "B.Com., M.Com.", designation: "Accountant - II", experience: "12 Years" },
  { name: "Mrs. Vrinda UK", qualification: "B.A.", designation: "BDE", experience: "3 Years" },
  { name: "Mr. Kabilan", qualification: "BBA, MBA", designation: "Principal Secretary", experience: "3 Years" },
  { name: "Mr. Janathiv", qualification: "B.E. - ECE", designation: "CEO Secretary", experience: "1 Year" },
  { name: "Mr. Manikandan S", qualification: "BCA", designation: "BDE", experience: "4 Years" },
  { name: "Mrs. Sivasankari A", qualification: "B.E., MBA", designation: "Digital Team Head", experience: "7 Years" },
  { name: "Mr. Mohamed Ali", qualification: "BBA, MBA", designation: "DTP BDE", experience: "2 Years" },
  { name: "Mr. Umpathy J", qualification: "HSC", designation: "Assistant", experience: "8 Years" },
  { name: "Mr. Ravindhar Kumar L", qualification: "B.E.", designation: "Admission Team Manager", experience: "10 Years" },
  { name: "Ms. Bharathi R", qualification: "B.Com", designation: "Course Counsellor Team Lead", experience: "13 Years" },
  { name: "Ms. Seneha S", qualification: "BCA", designation: "Course Counsellor", experience: "4 Years" },
  { name: "Ms. Punitha", qualification: "B.Tech", designation: "Course Counsellor", experience: "4 Years" },
  { name: "Mr. A. Denis", qualification: "B.Sc., M.Sc.", designation: "Library Assistant", experience: "4 Years" },
  { name: "Mr. I. Selva Kumar", qualification: "B.Sc., M.Sc.", designation: "Lab Assistant", experience: "4 Years" },
  { name: "Mr. Rajaguru", qualification: "Masters in 3D Animation", designation: "Video Editor", experience: "5 Years" },
  { name: "Mr. Tamilselvan S", qualification: "12th", designation: "Maintenance", experience: "2 Years" },
  { name: "Ms. Vinitha", qualification: "B.Sc.", designation: "Admission", experience: "5 Years" },
  { name: "Ms. Livedhitha", qualification: "B.Sc. Physics", designation: "Admission", experience: "1 Year" },
];

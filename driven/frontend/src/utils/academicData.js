export const FACULTIES = [
  {
    name: 'FACULTY OF NATURAL AND APPLIED SCIENCES',
    programmes: [
      'Biochemistry',
      'Industrial Chemistry',
      'Mathematics',
      'Microbiology',
      'Physics with Electronics',
      'Statistics',
      'Biotechnology',
      'Computer Science',
      'Forensic Science',
      'Science Laboratory Technology',
      'Cyber Security',
      'Software Engineering',
    ],
  },
  {
    name: 'FACULTY OF ENGINEERING AND TECHNOLOGY',
    programmes: [
      'Agricultural Engineering',
      'Food Science and Technology',
      'Chemical Engineering',
      'Civil Engineering',
      'Computer Engineering',
      'Electrical and Electronic Engineering',
      'Industrial and Production Engr.',
      'Mechanical Engineering',
      'Biomedical Engineering',
      'Mechatronics Engineering',
      'Petroleum Engineering',
    ],
  },
  {
    name: 'FACULTY OF ENVIRONMENTAL SCIENCE AND MGT.',
    programmes: [
      'Building Technology',
      'Estate Management',
      'Quantity Surveying',
      'Urban and Regional Planning',
      'Surveying and Geoinformatics',
      'Architecture',
    ],
  },
];

export const getProgrammesForFaculty = (facultyName) => {
  return FACULTIES.find((faculty) => faculty.name === facultyName)?.programmes || [];
};

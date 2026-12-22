// Add the verified phone, booking fee, UPI ID and account name for each service.
// Keep an entry empty until its details have been confirmed.
export const services = [
  {
    id: 'fabrication',
    name: 'Fabrication and Welding',
    description: 'All types of welding and fabrication for gates, grills, railings, sheds and repairs for homes and offices.',
    image: '/images/fabrication.jpg',
    phone: '+918217586157',
    bookingFee: 149,
    upiId: '8217586157-2@ybl',
    upiName: 'Mohammad Gouse Peer Basha',
  },
  {
    id: 'electrical',
    name: 'Electrical',
    description: 'Electrical wiring, fittings, repairs and installations for homes, shops, offices and industrial spaces.',
    image: '/images/electrical.jpg',
    phone: '+91 9535194779',
    bookingFee: 149,
    upiId: '9535194779@ibl',
    upiName: 'Imran K',
  },
  {
    id: 'technology',
    name: 'Tech & Online Solutions',
    description: 'Mobile and computer repair, data recovery, online help and tech consultancy.',
    image: '/images/technology.jpg',
    phone: '+91 7483198580',
    bookingFee: 149,
    upiId: 'masalaoats69@axl',
    upiName: 'K Mohammed Thoukeer',
  },
];

// Add the shop's verified phone number when available.
export const electricalShop = {
  phone: '',
};

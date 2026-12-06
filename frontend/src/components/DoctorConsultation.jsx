import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, Star, Calendar, Download, Video, MapPin, Clock, CheckCircle, X } from 'lucide-react';
import { sound } from '../utils/sound';

export const DoctorConsultation = ({ doctors = [], onBookSlot, onDownloadPDF }) => {
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const defaultDoctors = [
    {
      id: 1,
      name: 'Dr. Priya Vasudevan',
      specialty: 'Reproductive Endocrinologist & PCOS Specialist',
      experience_years: 14,
      rating: 4.9,
      hospital: 'Apollo Women\'s Health Institute',
      location: 'Bengaluru / Teleconsult',
      availability_slots: ['09:30 AM', '11:00 AM', '02:30 PM', '05:00 PM'],
      consultation_fee: 850
    },
    {
      id: 2,
      name: 'Dr. Sunita Kulkarni',
      specialty: 'Senior Gynecologist & Fertility Consultant',
      experience_years: 18,
      rating: 4.8,
      hospital: 'Fortis La Femme',
      location: 'Mumbai / Teleconsult',
      availability_slots: ['10:00 AM', '12:15 PM', '04:00 PM', '06:30 PM'],
      consultation_fee: 1000
    },
    {
      id: 3,
      name: 'Dr. Meera Nair',
      specialty: 'Holistic Gynecologist & Metabolic Wellness',
      experience_years: 11,
      rating: 4.95,
      hospital: 'Aster CMI Healthcare',
      location: 'Kochi / Teleconsult',
      availability_slots: ['11:30 AM', '01:00 PM', '03:45 PM', '06:00 PM'],
      consultation_fee: 750
    }
  ];

  const docs = doctors.length > 0 ? doctors : defaultDoctors;

  const handleBook = (e) => {
    e.preventDefault();
    if (!selectedSlot || !selectedDoctor) return;
    sound.playSuccessChime();
    setBookingConfirmed(true);
    if (onBookSlot) {
      onBookSlot({
        doctor_id: selectedDoctor.id,
        appointment_date: new Date().toISOString().split('T')[0],
        time_slot: selectedSlot
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & PDF Download Action */}
      <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <UserCheck size={24} className="text-[#FF2E92]" /> Verified Doctor Consultations
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Connect with certified reproductive endocrinologists and gynecologists via tele-consultation
          </p>
        </div>

        <button
          onClick={onDownloadPDF}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs flex items-center gap-2.5 shadow-lg hover:scale-105 transition-all shrink-0"
        >
          <Download size={18} /> Download Health Report (PDF)
        </button>
      </div>

      {/* Doctor Cards Directory */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="p-5 rounded-3xl metallic-glass-card border border-metallic-border flex flex-col justify-between hover:border-[#FF2E92]/60 transition-all space-y-4"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-2xl bg-dark-800 border border-[#FF2E92]/40 text-[#FF2E92] font-extrabold flex items-center justify-center text-lg font-heading shadow-pink-glow">
                  {doc.name.split(' ')[1]?.[0] || 'D'}
                </div>
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                  <Star size={13} fill="#F59E0B" className="text-amber-400" /> {doc.rating}
                </div>
              </div>

              <h3 className="text-base font-bold text-white font-heading mt-3">
                {doc.name}
              </h3>
              <p className="text-xs text-[#FF2E92] font-medium mt-0.5">
                {doc.specialty}
              </p>
              <div className="text-[11px] text-gray-400 space-y-1 mt-2">
                <div className="flex items-center gap-1">
                  <MapPin size={12} className="text-gray-500" /> {doc.hospital}
                </div>
                <div>{doc.experience_years} Years Experience</div>
              </div>
            </div>

            <div className="pt-3 border-t border-metallic-border flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-500 uppercase">Consult Fee</span>
                <div className="text-sm font-bold text-white">₹{doc.consultation_fee}</div>
              </div>

              <button
                onClick={() => {
                  setSelectedDoctor(doc);
                  setBookingConfirmed(false);
                }}
                className="px-4 py-2 rounded-xl bg-dark-800 hover:bg-[#FF2E92] border border-metallic-border text-xs font-semibold text-white hover:border-transparent transition-all"
              >
                Book Slot
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Slot Booking Modal */}
      <AnimatePresence>
        {selectedDoctor && (
          <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md p-6 rounded-3xl metallic-glass-card border border-[#FF2E92]/50 shadow-pink-glow relative space-y-5"
            >
              <button
                onClick={() => setSelectedDoctor(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1"
              >
                <X size={18} />
              </button>

              {!bookingConfirmed ? (
                <>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#FF2E92]">
                      Consultation Booking
                    </span>
                    <h3 className="text-lg font-bold text-white font-heading mt-1">
                      {selectedDoctor.name}
                    </h3>
                    <p className="text-xs text-gray-400">{selectedDoctor.specialty}</p>
                  </div>

                  <form onSubmit={handleBook} className="space-y-4">
                    <div>
                      <label className="text-xs text-gray-300 font-semibold block mb-2">
                        Select Available Teleconsult Time Slot:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {(selectedDoctor.availability_slots || ['09:30 AM', '11:00 AM', '02:30 PM']).map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                              selectedSlot === slot
                                ? 'bg-[#FF2E92] text-white border-[#FF2E92] shadow-pink-glow'
                                : 'bg-dark-900 border-metallic-border text-gray-300 hover:border-gray-500'
                            }`}
                          >
                            <Clock size={12} className="inline mr-1" /> {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!selectedSlot}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white font-bold text-xs shadow-pink-glow hover:scale-[1.02] disabled:opacity-40 transition-all"
                    >
                      Confirm Booking (₹{selectedDoctor.consultation_fee})
                    </button>
                  </form>
                </>
              ) : (
                <div className="text-center py-4 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                    <CheckCircle size={32} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white font-heading">
                      Appointment Confirmed!
                    </h3>
                    <p className="text-xs text-gray-300 mt-1">
                      Booked with {selectedDoctor.name} for Today at {selectedSlot}.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setIsVideoModalOpen(true)}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2"
                    >
                      <Video size={16} /> Join Video Call Room
                    </button>
                    <button
                      onClick={() => setSelectedDoctor(null)}
                      className="px-4 py-2.5 rounded-xl bg-dark-800 text-gray-300 text-xs font-semibold"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Video Consultation Simulation Room */}
      <AnimatePresence>
        {isVideoModalOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg">
            <div className="w-full max-w-3xl aspect-video rounded-3xl bg-dark-900 border border-[#FF2E92]/60 overflow-hidden relative flex flex-col justify-between p-6">
              <div className="flex items-center justify-between text-white z-10">
                <div className="flex items-center gap-2 bg-dark-800/80 px-3 py-1.5 rounded-xl border border-metallic-border">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span className="text-xs font-bold">Live Encrypted Teleconsultation</span>
                </div>
                <button
                  onClick={() => setIsVideoModalOpen(false)}
                  className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-col items-center justify-center text-center space-y-3 z-10">
                <div className="w-24 h-24 rounded-full bg-[#FF2E92]/20 border-2 border-[#FF2E92] flex items-center justify-center text-[#FF2E92] font-bold text-2xl animate-pulse">
                  {selectedDoctor?.name?.[3] || 'D'}
                </div>
                <h4 className="text-xl font-bold text-white font-heading">
                  Connected with {selectedDoctor?.name || 'Dr. Priya Vasudevan'}
                </h4>
                <p className="text-xs text-gray-400 max-w-sm">
                  Video stream initialized via WebRTC. Health summary PDF pre-attached to doctor's clinical view.
                </p>
              </div>

              <div className="flex justify-center gap-4 z-10">
                <button
                  onClick={() => setIsVideoModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs"
                >
                  End Consultation Call
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

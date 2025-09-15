import React, { useState, useEffect } from 'react';
import {
    User,
    Mail,
    Phone,
    Calendar,
    Shield,
    Wallet,
    TrendingUp,
    Camera,
    Edit3,
    Save,
    X,
    Loader2
} from 'lucide-react';
import useProfileStore from '@/stores/useProfileStore';
import { MEDIA_BASE_URL } from '@/lib/api';

const ProfileScreen = () => {
    const { profile, isEditing, loading, setEditing, updateProfile, uploadProfilePhoto, fetchProfile } = useProfileStore();

    const [formData, setFormData] = useState({
        name: profile?.name,
        email: profile?.email,
        phone: profile?.phone,
        date_of_birth: profile?.date_of_birth?.split('T')[0] || ''
    });
    useEffect(() => {
        fetchProfile()
    }, [updateProfile, uploadProfilePhoto])

    useEffect(() => {
        if (profile) {
            setFormData({
                name: profile?.name || '',
                email: profile?.email || '',
                phone: profile?.phone || '',
                date_of_birth: profile?.date_of_birth?.split('T')[0] || ''
            });
        }
    }, [profile, isEditing]);

    const handleSave = async () => {
        const result = await updateProfile(formData);
        if (result.success) {
            await fetchProfile(); // refetch after update
            setEditing(false);
        } else {
            console.error('Update failed:', result.error);
        }
    };


    const handlePhotoUpload = async (event: any) => {
        const file = event.target.files?.[0];
        if (file) {
            const result = await uploadProfilePhoto(file);
            if (result.success) {
                await fetchProfile(); // refetch after upload
            } else {
                console.error('Photo upload failed:', result.error);
            }
        }
    };

    const formatDate = (dateString: any) => {
        if (!dateString) return 'Not set';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatCurrency = (amount: any) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(parseFloat(amount));
    };

    {
        loading && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm">
                <Loader2 className="w-10 h-10 text-[#04B4DB] animate-spin" />
            </div>
        )
    }

    return (
        <div className=" bg-gradient-to-br from-blue-50 to-white p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#04B4DB] mb-2">Profile</h1>
                    <p className="text-gray-600">Manage your account information and preferences</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Profile Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Personal Information Card */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold text-[#04B4DB]">Personal Information</h2>
                                {!isEditing ? (
                                    <button
                                        onClick={() => setEditing(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-[#04B4DB] text-white rounded-lg hover:bg-[#0396c7] transition-colors"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                        Edit
                                    </button>
                                ) : (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleSave}
                                            disabled={loading}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                                        >
                                            {loading ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Save className="w-4 h-4" />
                                            )}
                                            Save
                                        </button>
                                        <button
                                            onClick={() => setEditing(false)}
                                            disabled={loading}
                                            className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                                            <User className="w-4 h-4 inline mr-2" />
                                            Full Name
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#04B4DB] focus:border-transparent"
                                            />
                                        ) : (
                                            <p className="text-gray-900 font-medium">{profile?.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                                            <Mail className="w-4 h-4 inline mr-2" />
                                            Email Address
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#04B4DB] focus:border-transparent"
                                            />
                                        ) : (
                                            <p className="text-gray-900">{profile?.email}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                                            <Phone className="w-4 h-4 inline mr-2" />
                                            Phone Number
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#04B4DB] focus:border-transparent"
                                            />
                                        ) : (
                                            <p className="text-gray-900">{profile?.phone}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                                            <Calendar className="w-4 h-4 inline mr-2" />
                                            Date of Birth
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="date"
                                                value={formData.date_of_birth}
                                                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#04B4DB] focus:border-transparent"
                                            />
                                        ) : (
                                            <p className="text-gray-900">{formatDate(profile?.date_of_birth)}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center">
                                        <Shield className="w-6 h-6 text-[#04B4DB] mx-auto mb-2" />
                                        <p className="text-sm font-medium text-gray-700">Role</p>
                                        <p className="text-lg font-semibold text-gray-900 capitalize">{profile?.role}</p>
                                    </div>
                                    <div className="text-center">
                                        <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${profile?.status === 'approved' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                                        <p className="text-sm font-medium text-gray-700">Status</p>
                                        <p className="text-lg font-semibold text-gray-900 capitalize">{profile?.status}</p>
                                    </div>
                                    <div className="text-center">
                                        <TrendingUp className="w-6 h-6 text-[#04B4DB] mx-auto mb-2" />
                                        <p className="text-sm font-medium text-gray-700">Credit Score</p>
                                        <p className="text-lg font-semibold text-gray-900">{profile?.profile?.credit_score}</p>
                                    </div>
                                    <div className="text-center">
                                        <Calendar className="w-6 h-6 text-[#04B4DB] mx-auto mb-2" />
                                        <p className="text-sm font-medium text-gray-700">Last Login</p>
                                        <p className="text-sm text-gray-900">{formatDate(profile?.last_login_at)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Financial Overview Card */}
                        {/* <div className="bg-white rounded-xl shadow-lg p-6"> */}
                        {/* <h2 className="text-xl font-semibold text-[#04B4DB] mb-6">Financial Overview</h2> */}
                        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"> */}
                        {/* <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg"> */}
                        {/* <Wallet className="w-8 h-8 text-green-600 mb-2" /> */}
                        {/* <p className="text-sm font-medium text-green-700">Wallet Balance</p> */}
                        {/* <p className="text-2xl font-bold text-green-800">{formatCurrency(profile?.profile.wallet_balance)}</p> */}
                        {/* </div> */}
                        {/*  */}
                        {/* <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg"> */}
                        {/* <TrendingUp className="w-8 h-8 text-blue-600 mb-2" /> */}
                        {/* <p className="text-sm font-medium text-blue-700">Total Lent</p> */}
                        {/* <p className="text-2xl font-bold text-blue-800">{formatCurrency(profile?.profile.total_lent)}</p> */}
                        {/* </div> */}
                        {/*  */}
                        {/* <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg"> */}
                        {/* <User className="w-8 h-8 text-purple-600 mb-2" /> */}
                        {/* <p className="text-sm font-medium text-purple-700">Total Borrowed</p> */}
                        {/* <p className="text-2xl font-bold text-purple-800">{formatCurrency(profile?.profile.total_borrowed)}</p> */}
                        {/* </div> */}
                        {/*  */}
                        {/* <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg"> */}
                        {/* <Shield className="w-8 h-8 text-orange-600 mb-2" /> */}
                        {/* <p className="text-sm font-medium text-orange-700">Trust Limit</p> */}
                        {/* <p className="text-2xl font-bold text-orange-800">{formatCurrency(profile?.profile.trust_limit)}</p> */}
                        {/* </div> */}
                        {/*  */}
                        {/* <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-4 rounded-lg"> */}
                        {/* <TrendingUp className="w-8 h-8 text-teal-600 mb-2" /> */}
                        {/* <p className="text-sm font-medium text-teal-700">Successful Loans</p> */}
                        {/* <p className="text-2xl font-bold text-teal-800">{profile?.profile.successful_loans}</p> */}
                        {/* </div> */}
                        {/*  */}
                        {/* <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg"> */}
                        {/* <X className="w-8 h-8 text-red-600 mb-2" /> */}
                        {/* <p className="text-sm font-medium text-red-700">Defaulted Loans</p> */}
                        {/* <p className="text-2xl font-bold text-red-800">{profile?.profile.defaulted_loans}</p> */}
                        {/* </div> */}
                        {/* </div> */}
                        {/* </div> */}
                    </div>

                    {/* Right Column - Profile Picture */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
                            <h3 className="text-lg font-semibold text-[#04B4DB] mb-4">Profile Picture</h3>
                            <div className="text-center">
                                <div className="relative inline-block mb-4">
                                    <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 mx-auto">
                                        {profile?.photo_url ? (
                                            <img
                                                src={`${MEDIA_BASE_URL}/${profile?.photo_url}`}
                                                alt={profile?.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <User className="w-16 h-16 text-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                    {loading && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                                            <Loader2 className="w-8 h-8 text-white animate-spin" />
                                        </div>
                                    )}
                                </div>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoUpload}
                                    className="hidden"
                                    id="photo-upload"
                                    disabled={loading}
                                />
                                <label
                                    htmlFor="photo-upload"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#04B4DB] text-white rounded-lg hover:bg-[#0396c7] transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    <Camera className="w-4 h-4" />
                                    Change Photo
                                </label>
                            </div>

                            {/* <div className="mt-6 pt-6 border-t border-gray-200"> */}
                            {/* <div className="space-y-3"> */}
                            {/* <div className="flex justify-between items-center"> */}
                            {/* <span className="text-sm font-medium text-gray-700">Borrower</span> */}
                            {/* <div className={`w-3 h-3 rounded-full ${profile.profile.is_borrower ? 'bg-green-500' : 'bg-gray-300'}`}></div> */}
                            {/* </div> */}
                            {/* <div className="flex justify-between items-center"> */}
                            {/* <span className="text-sm font-medium text-gray-700">Lender</span> */}
                            {/* <div className={`w-3 h-3 rounded-full ${profile.profile.is_lender ? 'bg-green-500' : 'bg-gray-300'}`}></div> */}
                            {/* </div> */}
                            {/* </div> */}
                            {/* </div> */}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileScreen;
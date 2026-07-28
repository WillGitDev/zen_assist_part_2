'use client';

import styles from './Claim.module.css';
import { useState } from 'react';
import { autoTagClaim, updateClaimTag } from '@/api-client.js';

export default function ClaimComponent({ claim, isSelected, onClick, onTagClick, onTagUpdate }) {
    const [isClassifying, setIsClassifying] = useState(false);
    const [autoTagError, setAutoTagError] = useState(null);

    const handleTagClick = (e) => {
        e.stopPropagation();

        if (claim.tag && onTagClick) {
            onTagClick(claim.tag);
        }
    };

    const handleAutoTag = async (e) => {
        setAutoTagError(null);
        e.stopPropagation();
        setIsClassifying(true);

        try{
            const tag_predict = await autoTagClaim(claim.id, claim.content);
            await updateClaimTag(claim.id, tag_predict.category);
            onTagUpdate(claim.id, tag_predict.category);
        }catch(error){
            console.error('Erreur : ', error);
            setAutoTagError(error.message);
        }finally{
            setIsClassifying(false);
        }
    }

    return (
        <div
            className={`${styles.container} ${isSelected ? styles.selected : ''}`}
            onClick={onClick}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
        >
            <div className={styles.content}>
                <p
                    className={styles.text}
                    id={`claim-content-${claim.id}`}
                >
                    {claim.content}
                </p>
                {claim.tag && (
                    <button
                        className={styles.tag}
                        onClick={handleTagClick}
                        aria-label={`Navigate to ${claim.tag} inbox`}
                        title={`Go to ${claim.tag} inbox`}
                    >
                        {claim.tag}
                    </button>
                )}
                <button
                    onClick={handleAutoTag}
                    aria-label="Auto-tag button"
                    title="Tag claim"
                    disabled={isClassifying}
                >
                    {isClassifying ? '...' : 'Classifier'}
                </button>
                {autoTagError && (<p>{autoTagError}</p>)}
            </div>
        </div>
    );
}

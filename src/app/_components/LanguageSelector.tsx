"use client";

import React from 'react';
import { Select, MenuItem, FormControl, SelectChangeEvent } from '@mui/material';
import { useLanguage } from '@/app/contexts/LanguageContext';
import type { Locale } from '@/app/contexts/LanguageContext';
import { getLocaleMeta, LOCALE_REGISTRY } from '@/lib/i18n/localeRegistry';
import LanguageIcon from '@mui/icons-material/Language';

export default function LanguageSelector() {
    const { language, setLanguage, t } = useLanguage();

    const handleChange = (event: SelectChangeEvent) => {
        setLanguage(event.target.value as Locale);
    };

    return (
        <FormControl
            size="small"
            variant="standard"
            data-testid="navbar-language-selector"
            sx={{ m: 1, minWidth: 120 }}
        >
            <Select
                id="language-select"
                value={language}
                onChange={handleChange}
                displayEmpty
                inputProps={{ 'aria-label': t('languageSelector') }}
                startAdornment={<LanguageIcon sx={{ mr: 1 }} />}
                renderValue={(selected) => getLocaleMeta(selected).nativeName}
            >
                {LOCALE_REGISTRY.map((entry) => (
                    <MenuItem
                        key={entry.code}
                        value={entry.code}
                        lang={entry.code}
                        dir={entry.dir}
                    >
                        {entry.nativeName}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
}

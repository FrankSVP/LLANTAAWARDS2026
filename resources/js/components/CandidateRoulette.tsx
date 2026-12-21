import {
    useRef,
    useState,
    type CSSProperties,
    type MouseEvent as ReactMouseEvent,
    type PointerEvent as ReactPointerEvent,
} from 'react';
import type { Nomination } from '../types';

interface CandidateRouletteProps {
    categoryId: number;
    nominations: Nomination[];
    selectedNominationId: number | undefined;
    locked: boolean;
    onSelect: (categoryId: number, nominationId: number | null) => void;
}

interface DragState {
    startX: number;
    startRotation: number;
    currentRotation: number;
    dragged: boolean;
}

function normalizeIndex(index: number, total: number): number {
    return ((index % total) + total) % total;
}

function normalizeAngle(angle: number): number {
    return ((angle + 180) % 360 + 360) % 360 - 180;
}

export default function CandidateRoulette({
    categoryId,
    nominations,
    selectedNominationId,
    locked,
    onSelect,
}: CandidateRouletteProps) {
    const total = nominations.length;
    const step = 360 / total;
    const initiallySelectedIndex = nominations.findIndex((nomination) => nomination.id === selectedNominationId);
    const initialPosition = initiallySelectedIndex >= 0 ? initiallySelectedIndex : 0;
    const [activeIndex, setActiveIndex] = useState(initialPosition);
    const [rotation, setRotation] = useState(-initialPosition * step);
    const [isDragging, setIsDragging] = useState(false);
    const positionRef = useRef(initialPosition);
    const dragRef = useRef<DragState | null>(null);
    const suppressClickRef = useRef(false);

    const chooseNomination = (index: number) => {
        const nomination = nominations[index];

        if (nomination) {
            onSelect(categoryId, nomination.id);
        }
    };

    const moveTo = (index: number) => {
        if (locked) {
            return;
        }

        let distance = index - activeIndex;

        if (distance > total / 2) {
            distance -= total;
        } else if (distance < -total / 2) {
            distance += total;
        }

        const nextPosition = positionRef.current + distance;
        positionRef.current = nextPosition;
        setRotation(-nextPosition * step);
        setActiveIndex(index);
        chooseNomination(index);
    };

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (locked || (event.pointerType === 'mouse' && event.button !== 0)) {
            return;
        }

        dragRef.current = {
            startX: event.clientX,
            startRotation: rotation,
            currentRotation: rotation,
            dragged: false,
        };
        setIsDragging(true);
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;

        if (!drag) {
            return;
        }

        const distance = event.clientX - drag.startX;
        const nextRotation = drag.startRotation + distance * 0.32;

        if (Math.abs(distance) > 6 && !drag.dragged) {
            event.currentTarget.setPointerCapture(event.pointerId);
        }

        drag.currentRotation = nextRotation;
        drag.dragged = drag.dragged || Math.abs(distance) > 6;
        setRotation(nextRotation);
    };

    const finishDragging = (cancelled = false) => {
        const drag = dragRef.current;

        if (!drag) {
            return;
        }

        dragRef.current = null;
        setIsDragging(false);

        if (cancelled) {
            setRotation(-positionRef.current * step);
            return;
        }

        const nextPosition = Math.round(-drag.currentRotation / step);
        const targetIndex = normalizeIndex(nextPosition, total);
        positionRef.current = nextPosition;
        setRotation(-nextPosition * step);
        setActiveIndex(targetIndex);

        if (drag.dragged) {
            suppressClickRef.current = true;
            chooseNomination(targetIndex);
            window.setTimeout(() => {
                suppressClickRef.current = false;
            }, 0);
        }
    };

    const handleSceneClick = (event: ReactMouseEvent<HTMLDivElement>) => {
        if (locked || suppressClickRef.current) {
            return;
        }

        if (event.target instanceof Element && event.target.closest('.roulette-candidate')) {
            return;
        }

        const bounds = event.currentTarget.getBoundingClientRect();
        const distanceFromCenter = event.clientX - bounds.left - bounds.width / 2;
        const centralZone = Math.min(90, bounds.width * 0.18);

        if (distanceFromCenter < -centralZone) {
            moveTo(normalizeIndex(activeIndex - 1, total));
        } else if (distanceFromCenter > centralZone) {
            moveTo(normalizeIndex(activeIndex + 1, total));
        } else {
            moveTo(activeIndex);
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            event.stopPropagation();
            moveTo(normalizeIndex(activeIndex - 1, total));
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            event.stopPropagation();
            moveTo(normalizeIndex(activeIndex + 1, total));
        }
    };

    const renderImage = (image: string | null | undefined, name: string, fallbackSize: string) => {
        const isLogo = image?.endsWith('.svg') ?? false;
        const isFullBleedLogo = image?.endsWith('/javascript.svg') || image?.endsWith('/typescript.svg');

        if (image) {
            return (
                <img
                    src={image}
                    alt=""
                    draggable={false}
                    className={isFullBleedLogo ? 'object-cover' : isLogo ? 'object-contain p-5 sm:p-7' : 'object-cover'}
                />
            );
        }

        return (
            <span
                className={`flex h-full w-full items-center justify-center font-display text-gold ${fallbackSize}`}
            >
                {name.slice(0, 1).toUpperCase()}
            </span>
        );
    };

    if (total === 2) {
        return (
            <div className="roulette-wrap">
                <div
                    className="mx-auto grid max-w-2xl grid-cols-2 gap-4 px-1 pt-8 sm:gap-6"
                    role="radiogroup"
                    aria-label={`Nominados de la categoría. ${total} opciones.`}
                >
                    {nominations.map((nomination, index) => {
                        const isSelected = nomination.id === selectedNominationId;

                        return (
                            <button
                                key={nomination.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={`${nomination.name}${isSelected ? ', seleccionado' : ''}`}
                                disabled={locked}
                                onClick={() => onSelect(categoryId, nomination.id)}
                                className={`candidate-pick ${isSelected ? 'is-selected' : ''}`}
                            >
                                <span className="pick-number">{String(index + 1).padStart(2, '0')}</span>
                                <span className="candidate-pick-image">
                                    {renderImage(nomination.image, nomination.name, 'text-4xl sm:text-5xl')}
                                </span>
                                <span className="candidate-pick-name">{nomination.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    const desktopRadius = total === 3 ? 330 : total === 4 ? 360 : 420;
    const mobileRadius = total === 3 ? 215 : total === 4 ? 235 : 260;

    return (
        <div className="roulette-wrap">
            <div
                className={`candidate-roulette ${isDragging ? 'is-dragging' : ''}`}
                style={
                    {
                        '--roulette-radius': `${mobileRadius}px`,
                        '--roulette-radius-desktop': `${desktopRadius}px`,
                    } as CSSProperties
                }
                role="radiogroup"
                aria-label={`Nominados de la categoría. ${total} opciones.`}
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onClick={handleSceneClick}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => finishDragging()}
                onPointerCancel={() => finishDragging(true)}
                onTouchStart={(event) => event.stopPropagation()}
                onTouchEnd={(event) => event.stopPropagation()}
            >
                <div className="roulette-spotlight" aria-hidden="true" />
                <div className="roulette-pointer" aria-hidden="true">
                    <span />
                </div>

                <div
                    className="roulette-ring"
                    style={{ transform: 'translateZ(calc(0px - var(--roulette-radius-current))) rotateX(-4deg)' }}
                >
                    {nominations.map((nomination, index) => {
                        const isActive = index === activeIndex;
                        const isSelected = nomination.id === selectedNominationId;
                        const rawCandidateAngle = index * step + rotation;
                        const candidateAngle = normalizeAngle(rawCandidateAngle);

                        return (
                            <button
                                key={nomination.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={`${nomination.name}${isSelected ? ', seleccionado' : ''}`}
                                tabIndex={isActive ? 0 : -1}
                                disabled={locked}
                                onClick={() => {
                                    if (!suppressClickRef.current) {
                                        moveTo(index);
                                    }
                                }}
                                className={`roulette-candidate ${isActive ? 'is-active' : ''} ${isSelected ? 'is-selected' : ''}`}
                                style={{
                                    transform: `translate(-50%, -50%) rotateY(${rawCandidateAngle}deg) translateZ(var(--roulette-radius-current)) rotateY(${candidateAngle * -0.75}deg)`,
                                }}
                            >
                                <span className="roulette-candidate-number">{String(index + 1).padStart(2, '0')}</span>
                                <span className="roulette-candidate-image">
                                    {renderImage(nomination.image, nomination.name, 'text-5xl sm:text-6xl')}
                                </span>
                                <span className="roulette-candidate-name">{nomination.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="relative z-10 mx-auto mt-4 flex max-w-xl items-center justify-center gap-10 px-4">
                <button
                    type="button"
                    onClick={() => moveTo(normalizeIndex(activeIndex - 1, total))}
                    disabled={locked}
                    className="roulette-control"
                    aria-label={`Nominado anterior: ${nominations[normalizeIndex(activeIndex - 1, total)].name}`}
                >
                    <span aria-hidden="true">←</span>
                </button>

                <button
                    type="button"
                    onClick={() => moveTo(normalizeIndex(activeIndex + 1, total))}
                    disabled={locked}
                    className="roulette-control"
                    aria-label={`Nominado siguiente: ${nominations[normalizeIndex(activeIndex + 1, total)].name}`}
                >
                    <span aria-hidden="true">→</span>
                </button>
            </div>
        </div>
    );
}

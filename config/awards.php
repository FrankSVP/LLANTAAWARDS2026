<?php

return [

    'voting_closes_at' => env('VOTING_CLOSES_AT', '2026-12-31 23:59'),

    'timezone' => env('AWARDS_TIMEZONE', 'America/Lima'),

    'strict_ip' => (bool) env('AWARDS_STRICT_IP', false),

    'categories' => [
        [
            'slug' => 'mas-aferrado-programacion-tradicional',
            'name' => 'EL MÁS AFERRADO A LA PROGRAMACIÓN TRADICIONAL',
            'nominations' => [
                'MiduDev',
                'sofidev',
                'nicktrabajador',
            ],
        ],
        [
            'slug' => 'el-que-se-fue-a-la-nube',
            'name' => 'EL QUE SE FUE A LA NUBE',
            'nominations' => [
                'YOECODE',
            ],
        ],
        [
            'slug' => 'mejor-modelo-de-ia',
            'name' => 'MEJOR MODELO DE IA',
            'nominations' => [
                'GPT Astra 6',
                'Claude Fable 5.2',
                'deepseek 4.1 flash',
            ],
        ],
        [
            'slug' => 'programador-revelacion',
            'name' => 'PROGRAMADOR REVELACIÓN',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'peor-video-del-canal',
            'name' => 'PEOR VIDEO DEL CANAL',
            'nominations' => [
                '¿CÓMO HACER UNA API REST?',
                '¿EL INGENIERO DE SISTEMAS ARREGLA COMPUTADORAS?',
                'CURSO DE PROGRAMACIÓN FUNCIONAL EN JAVA',
            ],
        ],
        [
            'slug' => 'mejor-video-del-canal',
            'name' => 'MEJOR VIDEO DEL CANAL',
            'nominations' => [
                'EL ÉXITO Y CAÍDA DE LA PROGRAMACIÓN',
                '¿LA I.A. ACABÓ CON LOS FRAMEWORKS DE JAVASCRIPT?',
            ],
        ],
        [
            'slug' => 'invitado-o-invitada-del-ano',
            'name' => 'INVITADO O INVITADA DEL AÑO',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'el-mejor-vende-humo',
            'name' => 'EL MEJOR VENDE HUMO',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'el-peor-vende-humo',
            'name' => 'EL PEOR VENDE HUMO',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'mejor-crud-del-canal',
            'name' => 'MEJOR CRUD DEL CANAL',
            'nominations' => [
                'mejor?? son una mierdaaa!!',
            ],
        ],
        [
            'slug' => 'el-vibecoder-del-ano',
            'name' => 'EL VIBECODER DEL AÑO',
            'nominations' => [
                'Gentleman programming',
                'MiduDev',
            ],
        ],
        [
            'slug' => 'proyecto-mas-creativo-del-canal',
            'name' => 'PROYECTO MÁS CREATIVO DEL CANAL',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'proyecto-mas-aburrido-del-canal',
            'name' => 'PROYECTO MÁS ABURRIDOP CEL CANAL',
            'nominations' => [
                'notas tipo posit',
            ],
        ],
        [
            'slug' => 'mejor-vende-humo-de-ia',
            'name' => 'MEJOR VENDE HUMO DE IA',
            'nominations' => [
                'Alvaro Felipe el de edteam',
                'Freddy Vega',
                'Dario Amodei',
            ],
        ],
        [
            'slug' => 'automatizador-del-ano',
            'name' => 'AUTOMATIZADOR DEL AÑO',
            'nominations' => [
                'MiduDev',
                'Pildoras de programación',
            ],
        ],
        [
            'slug' => 'programador-guapo',
            'name' => 'PROGRAMADOR GUAPO',
            'nominations' => [
                'Pildoras de programación',
            ],
        ],
        [
            'slug' => 'donador-del-ano-del-canal',
            'name' => 'DONADOR DEL AÑO DEL CANAL',
            'nominations' => [
                'rorschach1872',
            ],
        ],
        [
            'slug' => 'el-mas-lloron-por-la-ia',
            'name' => 'EL MÁS LLORÓN POR LA IA',
            'nominations' => [
                'sin rueda tecnologica',
            ],
        ],
        [
            'slug' => 'el-mas-guapo-de-la-comunidad',
            'name' => 'EL MÁS GUAPO DE LA COMUNIDAD',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'lenguaje-de-programacion-revelacion',
            'name' => 'EL LENGUAJE DE PROGRAMACIÓN REVELACIÓN',
            'nominations' => [
                'rust',
                'typescript',
                'go',
            ],
        ],
        [
            'slug' => 'lenguaje-decepcion-del-ano',
            'name' => 'EL LENGUAJE DECEPCIÓN DEL AÑO',
            'nominations' => [
                'php (no esperaba nada y aun asi me decepciona )',
                'javascript',
                'python',
            ],
        ],
        [
            'slug' => 'mejor-escandalo-de-la-programacion',
            'name' => 'EL MEJOR ESCÁNDALO DE LA PROGRAMACIÓN',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'el-mas-poligamo-de-la-programacion',
            'name' => 'EL MÁS POLÍGAMO DE LA PROGRAMACIÓN',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'mejor-framework-del-ano',
            'name' => 'MEJOR FRAMEWORK DEL AÑO',
            'nominations' => [
                'laravel rust',
            ],
        ],
        [
            'slug' => 'el-cambio-mas-radical-de-la-programacion',
            'name' => 'EL CAMBIO MÁS RADICAL DE LA PROGRAMACIÓN',
            'nominations' => [
                'NickTrabajador',
                'hdeleon (de programador a vende cursos)',
            ],
        ],
        [
            'slug' => 'la-peor-falla-de-la-programacion',
            'name' => 'La Peor Falla de la programación',
            'nominations' => [
                'PHP',
            ],
        ],
        [
            'slug' => 'programadores-que-ya-no-programan',
            'name' => 'Programadores que ya no programan',
            'nominations' => [
            ],
        ],
        [
            'slug' => 'mejor-clon-con-ia',
            'name' => 'Mejor Clon con I.A.',
            'nominations' => [
                'midulive',
            ],
        ],
        [
            'slug' => 'academia-de-programacion-en-mas-decadencia',
            'name' => 'Academia de Programación en más decadencia',
            'nominations' => [
                'sin rueda tecnologica',
            ],
        ],
        [
            'slug' => 'mejor-ceo-del-ano',
            'name' => 'Mejor CEO del año',
            'nominations' => [
            ],
        ],
    ],

];

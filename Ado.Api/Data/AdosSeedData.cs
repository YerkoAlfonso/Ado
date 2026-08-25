using Microsoft.EntityFrameworkCore;
using Ado.Api.Models;

namespace Ado.Api.Data;

public static class AdosSeedData
{
    public static async Task SeedModuloTAsync(AppDbContext context)
    {
        if (await context.Tests.AnyAsync(t => t.Name == "Módulo T")) return;

        var clasificacionTable = context.ClassificationTables.FirstOrDefault(t => t.Name == "Clasificación ADOS-2");
        if (clasificacionTable == null) return;

        var test = new Test
        {
            Id = Guid.NewGuid(),
            Name = "Módulo T",
            Description = "Afectación Social (AS)",
            ClassificationTableId = clasificacionTable.Id,
            CreatedAt = new DateTime(2025, 1, 1)
        };
        context.Tests.Add(test);

        // ── Módulo 1: Comunicación ──
        var moduloComunicacion = new Module { Id = Guid.NewGuid(), TestId = test.Id, Name = "Comunicación", Description = "", Order = 1 };
        context.Modules.Add(moduloComunicacion);

        var a2 = new Question
        {
            Id = Guid.NewGuid(),
            Code = "A2",
            Title = "Frecuencia de la vocalización espontánea dirigida a otros",
            CodeTitle = Question.ComputeCodeTitle("A2", "Frecuencia de la vocalización espontánea dirigida a otros"),
            Description = ""
        };
        var a7 = new Question
        {
            Id = Guid.NewGuid(),
            Code = "A7",
            Title = "Señalar",
            CodeTitle = Question.ComputeCodeTitle("A7", "Señalar"),
            Description = ""
        };
        var a8 = new Question
        {
            Id = Guid.NewGuid(),
            Code = "A8",
            Title = "Gestos",
            CodeTitle = Question.ComputeCodeTitle("A8", "Gestos"),
            Description = ""
        };
        context.Questions.AddRange(a2, a7, a8);

        context.QuestionOptions.AddRange(
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a2.Id, Value = 0, Label = "Dirige vocalizaciones hacia el familiar o cuidador o al examinador en varios contextos pragmáticos. Esto debe incluir charlar o vocalizar para ser amigable o para expresar interés, además de para expresar sus necesidades." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a2.Id, Value = 1, Label = "Dirige vocalizaciones al familiar o cuidador o al examinador inconsistentemente en varios contextos pragmáticos." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a2.Id, Value = 2, Label = "Dirige vocalizaciones al familiar o cuidador o al examinador consistentemente en un solo contexto pragmático (p.ej. sólo para hacer peticiones)." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a2.Id, Value = 3, Label = "Dirige una vocalización esporádica al familiar o cuidador o al examinador; o parece que las vocalizaciones no están dirigidas nunca o casi nunca al familiar o cuidador o al examinador. También se codifica si rara vez o nunca vocaliza. Codifique aquí si solo lloriqueo o llora debido a la frustración." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a7.Id, Value = 0, Label = "Señala con el dedo índice para mostrar una referencia dirigida visualmente (mirada coordinada hacia el objeto y la persona) a objetos que están a distancia, en al menos dos actividades (p. ej. señalar las burbujas y el globo)." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a7.Id, Value = 1, Label = "Señala para referirse a objetos, pero sin la flexibilidad ni la frecuencia suficiente como para darle un codigo de 0 (por ejemplo señala solo una vez como se describe en 0 o no hay coordinación de la mirada con el señalamiento a distancia, aunque puede haber alguna vocalización o produce una aproximación a la acción de señalar (coordinada con la mirada o con una vocalización) en vez de señalar con el dedo índice: o coordina la mirada o la vocalización únicamente con la acción de señalar incluye tocar una foto u otros objetos cercanos: o señalar de forma coordinada (con mirada o con vocalización) únicamente a una persona o a sí mismo." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a7.Id, Value = 2, Label = "Señala únicamente cuando está cerca de tocar o está tocando un objeto, sin que se coordine con la mirada o una vocalización. No es necesario que se trate de un gesto de señalar con el dedo índice bien formado." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a7.Id, Value = 3, Label = "No señala objetos de ninguna de las maneras descritas anteriormente." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a8.Id, Value = 0, Label = "Uso espontáneo de al menos tres gestos diferentes de cualquier tipo (descriptivo, convencional, emocional o instrumental, a excepción del gesto de intentar alcanzar objetos): por lo menos uno se debe usar más en más de una actividad (p.ej. burbujas, pelota,merienda)" },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a8.Id, Value = 1, Label = "Uso espontáneo de al menos dos gestos descriptivos, convencionales, instrumentales o emocionales: o de tres o más gestos, pero cada gesto se utiliza solo en una actividad. En este código se puede codificar el gesto comunicativo de intentar alcanzar objetos, pero no como parte del código 0." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a8.Id, Value = 2, Label = "Uso espontáneo de solo un gesto o de un gesto comunicativo para alcanzar objetos, como se describió anteriormente: o uso sólo de gestos solicitados o imitados." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = a8.Id, Value = 3, Label = "No hay un uso espontáneo, solicitado ni imitado de gestos descriptivos, convencionales instrumentales o emocionales; o solo hay un uso inapropiado." });

        context.ModuleQuestions.AddRange(
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloComunicacion.Id, QuestionId = a2.Id, Order = 1 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloComunicacion.Id, QuestionId = a7.Id, Order = 2 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloComunicacion.Id, QuestionId = a8.Id, Order = 3 });

        // ── Módulo 2: Interacción Social ──
        var moduloInteraccion = new Module { Id = Guid.NewGuid(), TestId = test.Id, Name = "Interacción Social", Description = "", Order = 2 };
        context.Modules.Add(moduloInteraccion);

        var b1 = new Question { Id = Guid.NewGuid(), Code = "B1", Title = "Contacto visual inusual", CodeTitle = Question.ComputeCodeTitle("B1", "Contacto visual inusual"), Description = "" };
        var b4 = new Question { Id = Guid.NewGuid(), Code = "B4", Title = "Expresiones faciales dirigidas a otros", CodeTitle = Question.ComputeCodeTitle("B4", "Expresiones faciales dirigidas a otros"), Description = "" };
        var b5 = new Question { Id = Guid.NewGuid(), Code = "B5", Title = "Integración de la mirada y otras conductas durante las iniciaciones sociales.", CodeTitle = Question.ComputeCodeTitle("B5", "Integración de la mirada y otras conductas durante las iniciaciones sociales."), Description = "" };
        var b6 = new Question { Id = Guid.NewGuid(), Code = "B6", Title = "Disfrute compartido durante la interacción", CodeTitle = Question.ComputeCodeTitle("B6", "Disfrute compartido durante la interacción"), Description = "" };
        var b7 = new Question { Id = Guid.NewGuid(), Code = "B7", Title = "Respuesta al nombre", CodeTitle = Question.ComputeCodeTitle("B7", "Respuesta al nombre"), Description = "" };
        var b8 = new Question { Id = Guid.NewGuid(), Code = "B8", Title = "Ignorar", CodeTitle = Question.ComputeCodeTitle("B8", "Ignorar"), Description = "" };
        var b9 = new Question { Id = Guid.NewGuid(), Code = "B9", Title = "Pedir", CodeTitle = Question.ComputeCodeTitle("B9", "Pedir"), Description = "" };
        var b12 = new Question { Id = Guid.NewGuid(), Code = "B12", Title = "Mostrar", CodeTitle = Question.ComputeCodeTitle("B12", "Mostrar"), Description = "" };
        var b13 = new Question { Id = Guid.NewGuid(), Code = "B13", Title = "Iniciación espontánea de la atención conjunta", CodeTitle = Question.ComputeCodeTitle("B13", "Iniciación espontánea de la atención conjunta"), Description = "" };
        var b14 = new Question { Id = Guid.NewGuid(), Code = "B14", Title = "Respuesta a la atención conjunta", CodeTitle = Question.ComputeCodeTitle("B14", "Respuesta a la atención conjunta"), Description = "" };
        var b15 = new Question { Id = Guid.NewGuid(), Code = "B15", Title = "Características de las iniciaciones sociales.", CodeTitle = Question.ComputeCodeTitle("B15", "Características de las iniciaciones sociales."), Description = "" };
        var b16b = new Question { Id = Guid.NewGuid(), Code = "B16b", Title = "Cantidad de iniciaciones sociales / mantenimiento de la atención: Familiar o Cuidador.", CodeTitle = Question.ComputeCodeTitle("B16b", "Cantidad de iniciaciones sociales / mantenimiento de la atención: Familiar o Cuidador."), Description = "" };
        var b18 = new Question { Id = Guid.NewGuid(), Code = "B18", Title = "Calidad general de la relación", CodeTitle = Question.ComputeCodeTitle("B18", "Calidad general de la relación"), Description = "" };
        context.Questions.AddRange(b1, b4, b5, b6, b7, b8, b9, b12, b13, b14, b15, b16b, b18);

        context.QuestionOptions.AddRange(
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b1.Id, Value = 0, Label = "Mirada inapropiada, con cambios sutiles entre-mezclados con otro tipo de comunicación" },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b1.Id, Value = 1, Label = "Mirada dirigida evidente con alguna modulación: sin embargo, no es consistente o no combina cambios sutiles con otro tipo de comunicación." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b1.Id, Value = 2, Label = "Establece un contacto visual modulado de manera pobre para iniciar, terminar o regular una interacción social." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b1.Id, Value = 3, Label = "Establece un contacto visual modulado de manera pobre para iniciar, terminar o regular una interacción social y evita activamente el contacto visual de manera frecuente (por ejemplo mirando hacia otro lado, empujando, cerrando los ojos)" },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b4.Id, Value = 0, Label = "Dirige diversas expresiones faciales apropiadas al familiar o cuidador o al examinador con la intención de comunicar estados emocionales o cognitivos." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b4.Id, Value = 1, Label = "Dirige algunas expresiones faciales al examinador o al familiar o cuidador (por ejemplo en los extremos emocionales) Se le puede asignar este código a un niño que dirija pocas expresiones faciales (pero más de una ), pero que dirija la mayoría de sus expresiones a otra persona." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b4.Id, Value = 2, Label = "Utiliza cierta variedad de expresiones faciales pero poco dirigidas o dirige una sola expresión facial." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b4.Id, Value = 3, Label = "Variedad limitada de expresiones faciales no dirigidas." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b5.Id, Value = 0, Label = "Normalmente utiliza un contacto visual adecuado junto con palabras o vocalizaciones o gestos para comunicar una interacción social." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b5.Id, Value = 1, Label = "Utiliza tanto el contacto visual como otras estrategias para comunicar una intención social en momentos diferentes, pero no los coordina entre sí. Asigne este código también si el niño integra ocasionalmente el contacto visual con palabras o vocalización o gestos." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b5.Id, Value = 2, Label = "Utiliza principalmente una estrategia (es decir, contacto visual, vocalizaciones o gestos) para comunicar intención social, sin integrarlos." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b5.Id, Value = 3, Label = "Utiliza pocas veces alguna estrategia comunicativa para comunicar intención social: o no hay iniciaciones sociales." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b6.Id, Value = 0, Label = "Da muestras claras de disfrute con el examinador que son adecuadas al contexto y que ocurren en más de una actividad. Debe incluir disfrute en al menos una actividad. Debe incluir disfrute en al menos una actividad que no sea de naturaleza puramente física (por ejemplo no codificar durante las cosquillas)." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b6.Id, Value = 1, Label = "Da muestras claras de disfrute dirigidas al examinador durante una sola interacción (puede ser de naturaleza física)" },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b6.Id, Value = 2, Label = "Muestra cierto disfrute apropiado en la interacción con el examinador o puede mjostrar disfrute en la interacción con el familiar o cuidador." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b6.Id, Value = 3, Label = "Muestra poco o ningún disfrute en la interacción con el examinador o el familiar o cuidador. Puede mostrar disfrute en sus propias acciones o en los juguetes disponibles." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b7.Id, Value = 0, Label = "Mira hacia la cara del examinador inmediatamente en, por lo menos, una de las dos primeras presiones realizadas por el examinador." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b7.Id, Value = 1, Label = "Mira hacia el familiar o cuidador después del primer o segundo intento de llamarle solo por su nombre: o mira hacia el examinador después del tercer o cuarto intento del examinador de llamarle solo por su nombre." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b7.Id, Value = 2, Label = "No mira hacia el examinador o el familiar o cuidador inmediatamente después de que se le haya llamado por su nombre en seis ocasiones, sino que mira solamente después de una vocalización o verbalización que le resulte interesante o familiar(por ejemplo chasquidos con la lengua, ¡Que te pillo!." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b7.Id, Value = 3, Label = "No mira hacia el examinador o al familiar o cuidador después de cualquier intento puramente verbal u oral para intentar conseguir su atención. Puede mirar en respuesta a que le toquen." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b8.Id, Value = 0, Label = "Demanda de atención clara, con mirada y vocalización integradas dirigidas hacia el examinador o el familiar cuidador." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b8.Id, Value = 1, Label = "Demanda de atención clara, con mirada y vocalización hacia el examinador o el familiar o cuidador pero sin estar integradas: o demanda de atención clara con gestos y verbalización hacia el examinador o el familiar o cuidador pero sin mirarles: o mirada y gestos sin vocalización." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b8.Id, Value = 2, Label = "Mira o vocaliza o hace gestos al examinador o al familiar o cuidador: o mira a su alrededor incluyendo al examinador o al familiar o cuidador: o se produce demanda de atención dudosa." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b8.Id, Value = 3, Label = "Comportamiento agitado o no dirigido hacia el examinador o el familiar o cuidador." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b9.Id, Value = 0, Label = "Exhibe una integración apropiada del contacto visual y de, por lo menos, un comportamiento más (p. ej., una vocalización, un gesto o alcanzar un objeto a un adulto), para pedir burbujas, el animal a control remoto, la rutina con objetos o la rutina social en más de una actividad. Debe incluir el establecimiento del contacto visual con el adulto y una indicación clara de que quiere que el adulto haga o le dé algo (p. ej., persistiendo con la petición si el adulto hace una pausa antes de responder). No incluye el hecho de tirar de la mano del examinador ni colocarla sobre un objeto o sobre sí mismo." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b9.Id, Value = 1, Label = "Exhibe los comportamientos descritos en el código 0, pero ocurren solo en una actividad." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b9.Id, Value = 2, Label = "Realiza uno o más de los comportamientos descritos anteriormente para pedir el animal, las burbujas o una rutina sin integrar el contacto visual con otros comportamientos, como pueden ser las vocalizaciones o los gestos. Este código incluye alcanzar un objeto a un adulto sin mirarlo, y mirarlo sin otro comportamiento que lo acompañe. También incluye que lo alcance claramente o que haga breves peticiones sin persistir en el intento. No incluye tirar del brazo del examinador ni colocar su mano sobre un objeto o sobre sí mismo." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b9.Id, Value = 3, Label = "No hace una petición directa como las especificadas en 0, 1 y 2. Puede participar en la rutina o rutinas o tratar de activar el objeto mediante vocalizaciones no dirigidas o golpeando sin mirar a otra persona o vocalizando para pedir ayuda, pero no lo pide como se especificó previamente. Puede incluir que el niño tire de la mano del examinador hacia un objeto o hacia sí mismo o que la coloque sobre ellos." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b12.Id, Value = 0, Label = "Muestra espontáneamente juguetes u objetos durante la evaluación con el ADOS-2, sosteniéndose o colocándolos delante de un adulto y estableciendo contacto visual con o sin vocalización." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b12.Id, Value = 1, Label = "Solo un ejemplo claro de mostrar, tal y como se describe para un código 0." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b12.Id, Value = 2, Label = "Muestra juguetes u objetos de una manera parcial o inconsistente (p. ej., sostiene un objeto o lo coloca delante de un adulto sin coordinarlo con el contacto visual)." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b12.Id, Value = 3, Label = "No muestra objetos a otra persona." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b13.Id, Value = 0, Label = "Usa el contacto visual integrado claramente para dirigir la atención de un adulto hacia un objeto que está fuera del alcance mirando primero al objeto, luego al examinador o familiar y nuevamente al objeto; o mostrando un cambio de la mirada de tres puntos empezando por el examinador o el familiar. El contacto visual puede estar integrado con la acción de señalar o con alguna vocalización. Un ejemplo claro es suficiente para asignar este código." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b13.Id, Value = 1, Label = "Mira el objeto y luego mira al examinador o al familiar o cuidador, pero no vuelve a mirar al objeto." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b13.Id, Value = 2, Label = "Hace referencias parciales a un objeto que está claramente fuera del alcance con el fin de dirigir la atención de un adulto. Puede mirar al objeto de manera espontánea o señalar o vocalizar algo, pero no coordina ninguna de estas dos acciones con mirar a otra persona." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b13.Id, Value = 3, Label = "No hay una aproximación a una iniciación espontánea de atención conjunta para dirigir la atención de otra persona hacia un objeto que está fuera del alcance del niño. Con este código se deberá codificar a un niño que mira al examinador o al familiar o cuidador y luego mira a un objeto sin combinar estas acciones con otras formas de comunicación (vocalizaciones o gestos)." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b14.Id, Value = 0, Label = "Usa el contacto visual integrado claramente para dirigir la atención de un adulto hacia un objeto que está fuera del alcance mirando primero al objeto, luego al examinador o familiar y nuevamente al objeto; o mostrando un cambio de la mirada de tres puntos empezando por el examinador o el familiar. El contacto visual puede estar integrado con la acción de señalar o con alguna vocalización. Un ejemplo claro es suficiente para asignar este código." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b14.Id, Value = 1, Label = "Mira el objeto y luego mira al examinador o al familiar o cuidador, pero no vuelve a mirar al objeto." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b14.Id, Value = 2, Label = "Hace referencias parciales a un objeto que está claramente fuera del alcance con el fin de dirigir la atención de un adulto. Puede mirar al objeto de manera espontánea o señalar o vocalizar algo, pero no coordina ninguna de estas dos acciones con mirar a otra persona." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b14.Id, Value = 3, Label = "No hay una aproximación a una iniciación espontánea de atención conjunta para dirigir la atención de otra persona hacia un objeto que está fuera del alcance del niño. Con este código se deberá codificar a un niño que mira al examinador o al familiar o cuidador y luego mira a un objeto sin combinar estas acciones con otras formas de comunicación (vocalizaciones o gestos)." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b15.Id, Value = 0, Label = "Uso efectivo de formas no verbales y verbales con la intención de realizar iniciaciones sociales claras hacia el examinador o hacia el familiar o cuidador. Estas iniciaciones deben ser apropiadas a los contextos inmediatos." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b15.Id, Value = 1, Label = "Las iniciaciones sociales tienen características ligeramente inusuales. Asigne este código si estas iniciaciones se restringen a demandas personales o si están relacionadas con intereses marcados, pero con alguna intención de implicar al familiar o al examinador en esos intereses." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b15.Id, Value = 2, Label = "Las iniciaciones a menudo carecen de integración en el contexto; o de naturaleza social. Asigne este código si muestra alguna iniciación social claramente inapropiada, incluso si se producen otras iniciaciones." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b15.Id, Value = 3, Label = "No hay iniciaciones sociales de ningún tipo." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b16b.Id, Value = 0, Label = "Intentos frecuentes de captar o mantener la atención del familiar o cuidador o de dirigirla hacia objetos o acciones interesantes para el niño." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b16b.Id, Value = 1, Label = "Algunos intentos de captar, mantener o dirigir la atención del familiar o cuidador como se describe en el código 0, pero que se observan con escasa frecuencia o en pocas actividades diferentes." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b16b.Id, Value = 2, Label = "Realiza intentos ocasionales de captar, mantener o dirigir la atención del familiar o cuidador, incluyendo iniciaciones que tienen únicamente la intención de buscar consuelo." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b16b.Id, Value = 3, Label = "Muestra relativamente poca preocupación con respecto si el familiar o cuidador está prestando atención o no, a menos que necesite ayuda (por ejemplo inicia contacto social solo para hacer peticiones)" },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b16b.Id, Value = 7, Label = "Demandas de atención inusualmente frecuentes, intensas o excesivas." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b16b.Id, Value = 8, Label = "El familiar o cuidador no estuvo presente durante la aplicación del ADOS-2" },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b18.Id, Value = 0, Label = "La interacción entre el niño y el examinador es agradable y apropiada dentro del contexto de la evaluación del ADOS-2." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b18.Id, Value = 1, Label = "La interacción es agradable a veces, pero no de forma sostenida (p. ej., a veces se ha sentido raro o poco natural, o el comportamiento del niño ha parecido mecánico o ligeramente inapropiado)." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b18.Id, Value = 2, Label = "Interacción unilateral o inusual dando como resultado una sesión ligeramente incómoda de manera sistemática." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = b18.Id, Value = 3, Label = "El niño muestra una consideración mínima hacia el examinador; o la observación es marcadamente difícil o incómoda durante una parte significativa del tiempo." });

        context.ModuleQuestions.AddRange(
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b1.Id, Order = 1 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b4.Id, Order = 2 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b5.Id, Order = 3 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b6.Id, Order = 4 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b7.Id, Order = 5 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b8.Id, Order = 6 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b9.Id, Order = 7 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b12.Id, Order = 8 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b13.Id, Order = 9 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b14.Id, Order = 10 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b15.Id, Order = 11 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b16b.Id, Order = 12 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloInteraccion.Id, QuestionId = b18.Id, Order = 13 });

        // ── Módulo 3: Conductas Repetitivas ──
        var moduloRepetitivas = new Module { Id = Guid.NewGuid(), TestId = test.Id, Name = "Conductas Repetitivas", Description = "", Order = 3 };
        context.Modules.Add(moduloRepetitivas);

        var d1 = new Question
        {
            Id = Guid.NewGuid(),
            Code = "D1",
            Title = "Interés sensorial inusual en los materiales de juego o en las personas",
            CodeTitle = Question.ComputeCodeTitle("D1", "Interés sensorial inusual en los materiales de juego o en las personas"),
            Description = ""
        };
        var d2 = new Question
        {
            Id = Guid.NewGuid(),
            Code = "D2",
            Title = "Movimiento de manos y dedos /postura.",
            CodeTitle = Question.ComputeCodeTitle("D2", "Movimiento de manos y dedos /postura."),
            Description = ""
        };
        var d5 = new Question
        {
            Id = Guid.NewGuid(),
            Code = "D5",
            Title = "Intereses inusualmente repetitivos o comportamientos estereotipados.",
            CodeTitle = Question.ComputeCodeTitle("D5", "Intereses inusualmente repetitivos o comportamientos estereotipados."),
            Description = ""
        };
        context.Questions.AddRange(d1, d2, d5);

        context.QuestionOptions.AddRange(
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d1.Id, Value = 0, Label = "No presenta intereses sensoriales inusuales ni comportamientos de búsqueda sensorial." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d1.Id, Value = 1, Label = "Varios intereses sensoriales posibles pero no tan claros como los especificados para el código 2; o solo se observa claramente un caso de interés sensorial inusual o de comportamiento de búsqueda sensorial. Solo un \"posible\" interés sensorial debe codificarse con 0." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d1.Id, Value = 2, Label = "Interés evidente por elementos sensoriales de los objetos o de los materiales de juego; o examen sensorial de sí mismo o de otros. Deben observarse dos o más ejemplos claros, los cuales pueden producirse durante la misma actividad." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d1.Id, Value = 3, Label = "Comportamientos evidentes e inusuales de búsqueda sensorial que ocurren durante al menos dos tareas o actividades diferentes y que pueden interferir con la evaluación del ADOS-2." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d2.Id, Value = 0, Label = "Ninguno" },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d2.Id, Value = 1, Label = "Movimientos inusuales o repetitivos que no son tan claros como lo que se especifica para los códigos 2 y 3" },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d2.Id, Value = 2, Label = "Hay manierismos de manos y dedos evidentes. Si son claros, pueden ser breves o infrecuentes." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d2.Id, Value = 3, Label = "Los manierismos, tal y como se han descrito anteriormente, ocurren frecuentemente durante al menos dos tareas o actividades diferentes o pueden interferir con la evaluación ADOS-2." },

            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d5.Id, Value = 0, Label = "No hubo comportamientos repetitivos ni estereotipados durante la evaluación con el ADOS-2." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d5.Id, Value = 1, Label = "Un interés o comportamiento que es repetitivo o estereotipado hasta el punto de ser inusual, incluyendo un gran interés por un juguete u objeto en particular, un interés claro por un objeto o actividad inusual (raro para el nivel de habilidades motoras que posee el niño), una actividad convertida en una rutina inusual o un interés claro por una parte de un objeto. Este interés o comportamiento surge durante otras actividades y no interfiere a la hora de llevar a cabo ninguna de las actividades del ADOS-2." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d5.Id, Value = 2, Label = "Intereses o comportamientos claramente repetitivos o estereotipados, tal y como se han descrito en el código anterior. Estos comportamientos constituyen una minoría sustancial de los intereses y comportamientos espontáneos del niño y pueden interferir con la capacidad del niño para completar las actividades del ADOS-2, pero es posible dirigir la atención del niño hacia otros objetos o actividades, aunque sea momentáneamente." },
            new QuestionOption { Id = Guid.NewGuid(), QuestionId = d5.Id, Value = 3, Label = "Los intereses o comportamientos repetitivos o estereotipados, tal y como se han descrito anteriormente, constituyen la mayoría de los intereses del niño; o el niño muestra resistencia o gran angustia ante los intentos de dirigir su atención hacia otros objetos o actividades." });

        context.ModuleQuestions.AddRange(
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloRepetitivas.Id, QuestionId = d1.Id, Order = 1 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloRepetitivas.Id, QuestionId = d2.Id, Order = 2 },
            new ModuleQuestion { Id = Guid.NewGuid(), ModuleId = moduloRepetitivas.Id, QuestionId = d5.Id, Order = 3 });

        await context.SaveChangesAsync();
    }
}
